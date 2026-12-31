export type RecipeAuthContext = Readonly<{
  userId: string;
  generation: number;
}>;

export function assertRecipeContext(context: RecipeAuthContext): void {
  if (!isRecipePhotoCacheContextCurrent(context.userId, context.generation)) {
    throw new Error("Sessione cambiata.");
  }
}

export async function verifyRecipeUser(
  auth: { getUser(): Promise<{ data: { user: { id: string } | null }; error: unknown }> },
  context: RecipeAuthContext,
): Promise<void> {
  assertRecipeContext(context);
  const { data: { user }, error } = await auth.getUser();
  if (error) throw error;
  if (user?.id !== context.userId) throw new Error("Sessione cambiata.");
  assertRecipeContext(context);
}

type CachedPhotoUrl = {
  url: string;
  expiresAt: number;
};

const cache = new Map<string, CachedPhotoUrl>();

let activeUserId: string | null = null;
let cacheGeneration = 0;

const EXPIRY_MARGIN_MS = 5 * 60 * 1000;

export function setRecipePhotoCacheUser(
  userId: string | null,
): void {
  if (activeUserId !== userId) {
    cache.clear();
    activeUserId = userId;
    cacheGeneration += 1;
  }
}

export function getRecipePhotoCacheGeneration(): number {
  return cacheGeneration;
}

export function isRecipePhotoCacheContextCurrent(
  userId: string,
  generation: number,
): boolean {
  return (
    activeUserId === userId &&
    cacheGeneration === generation
  );
}

export function getCachedRecipePhotoUrl(
  userId: string,
  storagePath: string,
  now = Date.now(),
): string | undefined {
  if (activeUserId !== userId) {
    return undefined;
  }

  const entry = cache.get(storagePath);

  if (!entry) {
    return undefined;
  }

  if (entry.expiresAt <= now) {
    cache.delete(storagePath);
    return undefined;
  }

  return entry.url;
}

export function cacheRecipePhotoUrl(
  userId: string,
  storagePath: string,
  url: string,
  expiresIn: number,
  now = Date.now(),
): void {
  if (activeUserId !== userId) {
    return;
  }

  const ttlMs = expiresIn * 1000;

  const safetyMargin = Math.min(
    EXPIRY_MARGIN_MS,
    ttlMs * 0.1,
  );

  cache.set(storagePath, {
    url,
    expiresAt: now + ttlMs - safetyMargin,
  });
}

export function invalidateRecipePhotoUrls(
  userId: string,
  storagePaths: string[],
): void {
  if (activeUserId !== userId) {
    return;
  }

  for (const storagePath of storagePaths) {
    cache.delete(storagePath);
  }
}