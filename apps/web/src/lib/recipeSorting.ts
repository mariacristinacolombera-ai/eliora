import type { Recipe } from "../domain/Recipe";

export type RecipeSortOrder =
  | "newest"
  | "oldest"
  | "title-asc"
  | "title-desc"
  | "last-prepared";

function getTimestamp(value?: string): number | null {
  if (!value) return null;

  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : null;
}

function getLastPreparedTimestamp(recipe: Recipe): number | null {
  let latest: number | null = null;

  for (const preparation of recipe.preparations) {
    const timestamp = getTimestamp(preparation.preparedAt);

    if (timestamp !== null && (latest === null || timestamp > latest)) {
      latest = timestamp;
    }
  }

  return latest;
}

function compareDates(
  a: number | null,
  b: number | null,
  ascending: boolean,
): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;

  return ascending ? a - b : b - a;
}

export function sortRecipes(
  recipes: Recipe[],
  order: RecipeSortOrder,
): Recipe[] {
  return [...recipes].sort((a, b) => {
    switch (order) {
      case "title-asc":
        return a.title.localeCompare(b.title, "it", {
          sensitivity: "base",
          numeric: true,
        });

      case "title-desc":
        return b.title.localeCompare(a.title, "it", {
          sensitivity: "base",
          numeric: true,
        });

      case "oldest":
        return compareDates(
          getTimestamp(a.createdAt),
          getTimestamp(b.createdAt),
          true,
        );

      case "last-prepared":
        return compareDates(
          getLastPreparedTimestamp(a),
          getLastPreparedTimestamp(b),
          false,
        );

      case "newest":
      default:
        return compareDates(
          getTimestamp(a.createdAt),
          getTimestamp(b.createdAt),
          false,
        );
    }
  });
}