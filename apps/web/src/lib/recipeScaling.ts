import type { Ingredient } from "../domain/Recipe";

export function parseQuantity(
  value: string,
): number | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  if (trimmed.includes("/")) {
    const [numerator, denominator] = trimmed
      .split("/")
      .map(Number);

    if (
      Number.isFinite(numerator) &&
      Number.isFinite(denominator) &&
      denominator !== 0
    ) {
      return numerator / denominator;
    }

    return null;
  }

  const parsed = Number(
    trimmed.replace(",", "."),
  );

  return Number.isFinite(parsed)
    ? parsed
    : null;
}

function formatQuantity(value: number): string {
  const rounded =
    Math.round(value * 100) / 100;

  return String(rounded).replace(".", ",");
}

export function parseQuantityRange(
  value: string,
): [number, number] | null {
  const match = value.trim().match(
    /^(\d+(?:[.,]\d+)?)\s*[-–—]\s*(\d+(?:[.,]\d+)?)$/,
  );

  if (!match) {
    return null;
  }

  const min = parseQuantity(match[1]);
  const max = parseQuantity(match[2]);

  if (min === null || max === null || min > max) {
    return null;
  }

  return [min, max];
}

export function scaleIngredients(
  ingredients: Ingredient[],
  factor: number,
): Ingredient[] {
  return ingredients.map((ingredient) => {
    const range = parseQuantityRange(
      ingredient.quantity,
    );

    if (range !== null) {
      return {
        ...ingredient,
        quantity: `${formatQuantity(range[0] * factor)}–${formatQuantity(range[1] * factor)}`,
      };
    }

    const numericQuantity =
      parseQuantity(ingredient.quantity);

    if (numericQuantity === null) {
      return ingredient;
    }

    return {
      ...ingredient,
      quantity: formatQuantity(
        numericQuantity * factor,
      ),
    };
  });
}