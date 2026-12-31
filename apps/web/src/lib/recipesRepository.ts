import type { Recipe } from "../domain/Recipe";
import type {
  NormalizeRecipeIssue,
} from "../domain/normalizeRecipe";
import {
  confirmRecipeWrite,
  prepareRecipeDelete,
  prepareRecipeWrite,
  readRecipeRow,
  RecipeSaveError,
} from "./recipePersistence";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  assertRecipeContext,
  verifyRecipeUser,
  type RecipeAuthContext,
} from "./recipePhotoUrlCache";

export { RecipeSaveError } from "./recipePersistence";

const recipeColumns = "id, data, created_at, updated_at, revision";


function logNormalizationIssues(
  context: { recipeId?: string; rowIndex?: number },
  issues: NormalizeRecipeIssue[],
): void {
  if (issues.length === 0) {
    return;
  }

  console.warn("Recipe JSON normalized with diagnostics.", {
    ...context,
    issues,
  });
}

export async function saveRecipeToSupabase(
  recipe: Recipe,
  context: RecipeAuthContext,
  client: SupabaseClient,
): Promise<string> {
  await verifyRecipeUser(client.auth, context);
  assertRecipeContext(context);
  const prepared = prepareRecipeWrite(recipe, context.userId);
  const { data: payload, match } = prepared;
  const changes = {
    data: payload,
    updated_at: new Date().toISOString(),
  };
  try {
    const write = match
      ? client.from("recipes").update(changes).match(match)
      : client.from("recipes").insert({
        ...changes,
        id: recipe.id,
        user_id: context.userId,
      });
    const { data, error } = await write.select(recipeColumns).maybeSingle();

    assertRecipeContext(context);
    if (!match && error?.code === "23505") {
      throw new RecipeSaveError("recipe_write_conflict", "Recipe already exists.");
    }
    if (error) throw error;

    return confirmRecipeWrite(recipe, context.userId, data, prepared);
  } catch (error) {
    if (error instanceof RecipeSaveError) throw error;
    console.error("Recipe write could not be confirmed.", error);
    throw new RecipeSaveError(
      "recipe_write_unconfirmed",
      "Unable to confirm the recipe write.",
    );
  }
}

// During the initial load only new, already confirmed recipes can be published.
export function mergeLoadedRecipes(current: Recipe[], loaded: Recipe[]): Recipe[] {
  const added = new Set(current.map(recipe => recipe.id));
  return [...current, ...loaded.filter(recipe => !added.has(recipe.id))];
}

export async function loadRecipesFromSupabase(
  context: RecipeAuthContext,
  client: SupabaseClient,
): Promise<Recipe[]> {
  await verifyRecipeUser(client.auth, context);
  assertRecipeContext(context);

  const { data, error } = await client
    .from("recipes")
    .select(recipeColumns)
    .eq("user_id", context.userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  assertRecipeContext(context);
  return (data ?? []).flatMap((row, rowIndex) => {
    const result = readRecipeRow(row, context.userId);

    if (!result.ok) {
      console.error("Invalid Recipe JSON skipped during list load.", {
        recipeId: row.id,
        rowIndex,
        issues: result.issues,
      });
      return [];
    }

    logNormalizationIssues(
      { recipeId: row.id, rowIndex },
      result.issues,
    );
    return [result.recipe];
  });
}

export async function deleteRecipeFromSupabase(
  recipe: Recipe,
  context: RecipeAuthContext,
  client: SupabaseClient,
): Promise<void> {
  await verifyRecipeUser(client.auth, context);
  assertRecipeContext(context);
  const match = prepareRecipeDelete(recipe, context.userId);

  try {
    const { data, error } = await client
      .from("recipes")
      .delete()
      .match(match)
      .select("id")
      .maybeSingle();

    assertRecipeContext(context);
    if (error) throw error;
    if (data === null) {
      throw new RecipeSaveError(
        "recipe_write_conflict",
        "Recipe changed or no longer exists.",
      );
    }
    if (data?.id !== recipe.id) {
      throw new RecipeSaveError(
        "recipe_write_unconfirmed",
        "Unable to confirm the recipe deletion.",
      );
    }
  } catch (error) {
    if (error instanceof RecipeSaveError) throw error;
    console.error("Recipe deletion could not be confirmed.", error);
    throw new RecipeSaveError(
      "recipe_write_unconfirmed",
      "Unable to confirm the recipe deletion.",
    );
  }
}
