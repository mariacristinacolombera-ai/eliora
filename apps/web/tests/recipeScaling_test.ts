import { scaleIngredients } from "../src/lib/recipeScaling.ts";
import type { Ingredient } from "../src/domain/Recipe.ts";

declare const Deno: {
  test(name: string, fn: () => void): void;
};

const cases: [string, number, string][] = [
  ["200", 2, "400"],
  ["200", 0.5, "100"],
  ["1,5", 2, "3"],
  ["1/2", 2, "1"],
  ["1/2", 0.5, "0,25"],
  ["200–250", 2, "400–500"],
  ["200–250", 0.5, "100–125"],
  ["200-250", 2, "400–500"],
  ["200—250", 2, "400–500"],
  ["200 - 250", 2, "400–500"],
  ["1,5–2", 2, "3–4"],
  ["1.5–2.5", 2, "3–5"],
  ["2–3", 2, "4–6"],
  ["2–3", 0.5, "1–1,5"],
  ["200–250", 1, "200–250"],
  ["250–200", 2, "250–200"],
  ["q.b.", 2, "q.b."],
  ["", 2, ""],
];

for (const [quantity, factor, expected] of cases) {
  Deno.test(`Scaling: ${quantity} × ${factor}`, () => {
    const ingredient: Ingredient = {
      id: "test-ingredient",
      quantity,
      unit: "g",
      name: "Ingrediente di test",
    };

    const original = JSON.stringify(ingredient);

    const result = scaleIngredients(
      [ingredient],
      factor,
    )[0];

    const expectedIngredient = {
      ...ingredient,
      quantity: expected,
    };

    if (
      JSON.stringify(result) !==
      JSON.stringify(expectedIngredient)
    ) {
      throw new Error(
        `Expected ${JSON.stringify(expectedIngredient)}, got ${JSON.stringify(result)}`,
      );
    }

    if (JSON.stringify(ingredient) !== original) {
      throw new Error("Original ingredient was modified");
    }
  });
}