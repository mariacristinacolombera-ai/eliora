import type { Recipe, RecipePhoto } from "../domain/Recipe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { prepareRecipeWrite } from "./recipePersistence";
import {
  getCachedRecipePhotoUrl,
  cacheRecipePhotoUrl,
  assertRecipeContext,
  verifyRecipeUser,
  type RecipeAuthContext,
} from "./recipePhotoUrlCache";

export const RECIPE_PHOTOS_BUCKET = "recipe-photos";
export const RECIPE_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const RECIPE_PHOTO_SIGNED_URL_TTL_SECONDS = 60 * 60;

function assertPathSegment(value: string, label: string): void {
  if (!value || value.includes("/") || value.includes("\\")) {
    throw new Error(`Invalid ${label}`);
  }
}

function assertPathsBelongToUser(
  storagePaths: string[],
  userId: string,
): void {
  const expectedPrefix = `${userId}/`;

  if (
    storagePaths.some(
      (storagePath) => !storagePath.startsWith(expectedPrefix),
    )
  ) {
    throw new Error("Recipe photo path does not belong to the current user");
  }
}

export function createRecipePhotoId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  if (typeof globalThis.crypto?.getRandomValues !== "function") {
    throw new Error("Secure random photo ID generation is not available");
  }

  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hexadecimal = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

  return [
    hexadecimal.slice(0, 8),
    hexadecimal.slice(8, 12),
    hexadecimal.slice(12, 16),
    hexadecimal.slice(16, 20),
    hexadecimal.slice(20),
  ].join("-");
}

export function buildRecipePhotoStoragePath(
  userId: string,
  recipeId: string,
  photoId: string,
): string {
  assertPathSegment(userId, "user id");
  assertPathSegment(recipeId, "recipe id");
  assertPathSegment(photoId, "photo id");

  return `${userId}/${recipeId}/${photoId}.webp`;
}

export type RecipePhotoAuthContext = RecipeAuthContext;

export async function createRecipePhotoUploadTarget(
  recipeId: string,
  context: RecipePhotoAuthContext,
  client: SupabaseClient,
): Promise<RecipePhoto> {
  await verifyRecipeUser(client.auth, context);
  assertRecipeContext(context);

  const photoId = createRecipePhotoId();

  return {
    id: photoId,
    storagePath: buildRecipePhotoStoragePath(
      context.userId,
      recipeId,
      photoId,
    ),
  };
}

type UploadRecipePhotoInput = {
  photo: RecipePhoto;
  file: Blob;
  context: RecipePhotoAuthContext;
  client: SupabaseClient;
};

export async function uploadRecipePhoto({
  photo,
  file,
  context,
  client,
}: UploadRecipePhotoInput): Promise<RecipePhoto> {
  if (file.type !== "image/webp") {
    throw new Error("Recipe photos must be WebP images");
  }

  if (file.size > RECIPE_PHOTO_MAX_BYTES) {
    throw new Error("Recipe photo exceeds the 5 MiB size limit");
  }

  await verifyRecipeUser(client.auth, context);
  assertRecipeContext(context);
  assertPathsBelongToUser([photo.storagePath], context.userId);

  const { error } = await client.storage
    .from(RECIPE_PHOTOS_BUCKET)
    .upload(photo.storagePath, file, {
      contentType: "image/webp",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  await verifyRecipeUser(client.auth, context);
  assertRecipeContext(context);
  return photo;
}

export async function compensateRecipePhotoAfterFailedSave(
  recipeId: string,
  photo: RecipePhoto,
  saveError: unknown,
): Promise<void> {
  console.warn(
    "Recipe photo retained in Storage for safe deferred cleanup.",
    {
      recipeId,
      photoId: photo.id,
      storagePath: photo.storagePath,
      saveError,
    },
  );
}

export class RecipePhotoUploadError extends Error {}

export async function saveRecipeWithPhoto(
  recipe: Recipe,
  upload: UploadRecipePhotoInput | undefined,
  isCurrent: () => boolean,
  save: (recipe: Recipe) => Promise<void>,
): Promise<void> {
  if (!isCurrent()) return;

  if (upload) {
    // Validate the complete candidate before Storage.
    // The repository checks it again at write time.
    prepareRecipeWrite(recipe, upload.context.userId);

    try {
      await uploadRecipePhoto(upload);
    } catch (error) {
      console.error(
        "Recipe photo upload failed. Retaining the path for deferred cleanup.",
        upload.photo,
      );
      throw new RecipePhotoUploadError(
        "Recipe photo upload failed.",
        { cause: error },
      );
    }
  }

  if (!isCurrent()) {
    if (upload) {
      console.warn(
        "Recipe photo retained in Storage after interrupted save.",
        {
          recipeId: recipe.id,
          photoId: upload.photo.id,
          storagePath: upload.photo.storagePath,
        },
      );
    }
    return;
  }

  try {
    await save(recipe);
  } catch (error) {
    if (upload) {
      await compensateRecipePhotoAfterFailedSave(
        recipe.id,
        upload.photo,
        error,
      );
    }
    throw error;
  }
}

export function getRecipePhotoStoragePaths(
  recipe: Pick<Recipe, "photos">,
): string[] {
  if (!Array.isArray(recipe.photos)) {
    return [];
  }

  return [
    ...new Set(
      recipe.photos.flatMap((photo) =>
        photo &&
        typeof photo.storagePath === "string" &&
        photo.storagePath.length > 0
          ? [photo.storagePath]
          : [],
      ),
    ),
  ];
}

export async function createRecipePhotoSignedUrls(
  storagePaths: string[],
  context: RecipePhotoAuthContext,
  client: SupabaseClient,
  expiresIn = RECIPE_PHOTO_SIGNED_URL_TTL_SECONDS,
): Promise<Record<string, string>> {
  const uniquePaths = [...new Set(storagePaths)];

  if (uniquePaths.length === 0) {
    return {};
  }

  if (!Number.isInteger(expiresIn) || expiresIn <= 0) {
    throw new Error("Signed URL expiry must be a positive integer");
  }

  await verifyRecipeUser(client.auth, context);
  assertRecipeContext(context);

  const { userId } = context;
  assertPathsBelongToUser(uniquePaths, userId);

  const signedUrls: Record<string, string> = {};
  const missingPaths: string[] = [];

  const useCache =
    expiresIn === RECIPE_PHOTO_SIGNED_URL_TTL_SECONDS;

  for (const storagePath of uniquePaths) {
    const cachedUrl = useCache
      ? getCachedRecipePhotoUrl(userId, storagePath)
      : undefined;

    if (cachedUrl) {
      signedUrls[storagePath] = cachedUrl;
    } else {
      missingPaths.push(storagePath);
    }
  }

  if (missingPaths.length === 0) {
    return signedUrls;
  }

  const requestedAt = Date.now();

  const { data, error } = await client.storage
    .from(RECIPE_PHOTOS_BUCKET)
    .createSignedUrls(missingPaths, expiresIn);

  assertRecipeContext(context);
  if (error) throw error;

  if (data.length !== missingPaths.length) {
    throw new Error(
      `Failed to create recipe photo signed URLs: expected ${missingPaths.length} results, received ${data.length}`,
    );
  }

  const receivedUrls: Record<string, string> = {};

  data.forEach((result, index) => {
    if (
      result.error ||
      !result.path ||
      !result.signedUrl
    ) {
      const storagePath =
        result.path ?? missingPaths[index] ?? "unknown";

      const reason =
        result.error ?? "missing path or signed URL";

      throw new Error(
        `Failed to create signed URL for recipe photo "${storagePath}" at batch index ${index}: ${reason}`,
      );
    }

    if (
      !missingPaths.includes(result.path) ||
      Object.hasOwn(receivedUrls, result.path)
    ) {
      throw new Error("Unexpected signed URL result path");
    }

    receivedUrls[result.path] = result.signedUrl;
  });

  for (const [storagePath, url] of Object.entries(receivedUrls)) {
    signedUrls[storagePath] = url;

    if (useCache) {
      cacheRecipePhotoUrl(
        userId,
        storagePath,
        url,
        expiresIn,
        requestedAt,
      );
    }
  }

  return signedUrls;
}
