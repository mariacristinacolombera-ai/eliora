import type { Recipe } from "../domain/Recipe";
import { getRecipeCategoryLabel } from "../domain/recipeCategories";

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function searchRecipes(
  recipes: Recipe[],
  query: string,
): Recipe[] {
  const terms = normalizeSearchText(query)
    .split(/\s+/)
    .filter(Boolean);

  if (terms.length === 0) {
    return recipes;
  }

  return recipes.filter((recipe) => {
    const searchableFields = [
  recipe.title,
  recipe.category,
  getRecipeCategoryLabel(recipe.category),
  ...recipe.tags,
  ...recipe.ingredients.map(
    (ingredient) => ingredient.name,
  ),
].map(normalizeSearchText);

    return terms.every((term) =>
      searchableFields.some((field) =>
        field.includes(term),
      ),
    );
  });
}