import { RecipeSaveError } from "./recipePersistence";
import type { Recipe, RecipePreparation } from "../domain/Recipe";

function preparationTimestamp(preparation: RecipePreparation): number {
  const timestamp = preparation.preparedAt
    ? new Date(preparation.preparedAt).getTime()
    : Number.NaN;

  return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
}

export function getPreparationsByRecency(
  preparations?: readonly RecipePreparation[],
): RecipePreparation[] {
  return [...(preparations ?? [])].sort((a, b) => {
    const aTimestamp = preparationTimestamp(a);
    const bTimestamp = preparationTimestamp(b);

    if (aTimestamp === bTimestamp) {
      return 0;
    }

    return bTimestamp > aTimestamp ? 1 : -1;
  });
}

export function getLatestPreparation(
  preparations?: readonly RecipePreparation[],
): (RecipePreparation & { preparedAt: string }) | undefined {
  const latestPreparation = getPreparationsByRecency(preparations)[0];

  return latestPreparation &&
    typeof latestPreparation.preparedAt === "string" &&
    Number.isFinite(new Date(latestPreparation.preparedAt).getTime())
    ? (latestPreparation as RecipePreparation & { preparedAt: string })
    : undefined;
}

export function updateRecipeMemory(
  base: Recipe,
  current: Recipe,
  preparation: RecipePreparation,
  memory: string | undefined,
): Recipe {
  const matches = current.preparations.filter(entry => entry.id === preparation.id);
  if (base !== current || !preparation.id || matches.length !== 1 || matches[0] !== preparation) {
    throw new RecipeSaveError("recipe_write_conflict", "The memory draft is stale.");
  }
  return {
    ...current,
    preparations: current.preparations.map(entry =>
      entry === preparation ? { ...entry, memory } : entry
    ),
  };
}
