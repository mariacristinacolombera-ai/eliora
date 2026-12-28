import type { Recipe, RecipeStatus } from "../domain/Recipe";
import { getRecipeCategoryLabel } from "../domain/recipeCategories";

export type RecipeFilters = {
  categories: string[];
  tags: string[];
  status: RecipeStatus | "all";
};

export function createEmptyRecipeFilters(): RecipeFilters {
  return {
    categories: [],
    tags: [],
    status: "all",
  };
}

export function filterRecipes(
  recipes: Recipe[],
  filters: RecipeFilters,
): Recipe[] {
  return recipes.filter((recipe) => {
    const matchesCategory =
      filters.categories.length === 0 ||
      filters.categories.includes(recipe.category);

    const matchesTags = filters.tags.every((tag) =>
      recipe.tags.includes(tag),
    );

    const matchesStatus =
      filters.status === "all" ||
      recipe.status === filters.status;

    return matchesCategory && matchesTags && matchesStatus;
  });
}

export function getRecipeFilterOptions(recipes: Recipe[]) {
  const categories = [...new Set(
    recipes.map((recipe) => recipe.category),
  )];

  const tags = [...new Set(
    recipes.flatMap((recipe) => recipe.tags),
  )];

  const compareLabels = (a: string, b: string) =>
    a.localeCompare(b, "it", { sensitivity: "base" });

 return {
  categories: categories.sort((a, b) =>
    compareLabels(
      getRecipeCategoryLabel(a),
      getRecipeCategoryLabel(b),
    ),
  ),
  tags: tags.sort(compareLabels),
};
}

export function countActiveRecipeFilters(
  filters: RecipeFilters,
): number {
  return (
    filters.categories.length +
    filters.tags.length +
    (filters.status === "all" ? 0 : 1)
  );
}