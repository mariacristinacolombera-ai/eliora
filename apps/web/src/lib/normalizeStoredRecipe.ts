import { normalizeRecipe } from "../domain/normalizeRecipe";

export function normalizeStoredRecipe(
  data: unknown,
  createdAt: unknown,
): ReturnType<typeof normalizeRecipe> {
  if (
    typeof data !== "object" ||
    data === null ||
    Array.isArray(data)
  ) {
    return normalizeRecipe(data);
  }

  return normalizeRecipe({
    ...data,
    createdAt,
  });
}