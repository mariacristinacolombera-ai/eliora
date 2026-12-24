import { recipeImportDraftToFormValues } from "../src/lib/recipeImport.ts";

declare const Deno: {
  test(name: string, fn: () => void): void;
};

function equal(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
  }
}

const cases = [
  ["250 g di carote cotte", "250", "g", "carote cotte"],
  ["80g di farina", "80", "g", "farina"],
  ["1,5 l di acqua", "1.5", "l", "acqua"],
  ["1 pizzico di sale", "1", "pizzico", "sale"],
  ["2 pizzichi di sale", "2", "pizzichi", "sale"],
  ["1 spicchio d’aglio", "1", "spicchio", "aglio"],
  ["1 filo d’olio", "1", "filo", "olio"],
  ["2 bustine di lievito", "2", "bustine", "lievito"],
  ["3 uova", "3", "", "uova"],
  ["2 banane mature", "2", "", "banane mature"],
  ["1/2 cucchiaino di sale", "0.5", "cucchiaino", "sale"],
  ["½ cucchiaino di pepe", "0.5", "cucchiaino", "pepe"],
  ["¼ l di latte", "0.25", "l", "latte"],
  ["¾ bicchiere di acqua", "0.75", "bicchiere", "acqua"],
  ["Sale q.b.", "", "", "Sale q.b."],
  ["2-3 uova", "2–3", "", "uova"],
  ["1/3 cucchiaio di cacao", "", "", "1/3 cucchiaio di cacao"],
  ["1 ½ cucchiaini di sale", "", "", "1 ½ cucchiaini di sale"],
  ["Olio extravergine di oliva", "", "", "Olio extravergine di oliva"],
  ["100% cacao", "", "", "100% cacao"],
  ["1 cucchiaio di olio", "1", "cucchiaio", "olio"],
["2 cucchiai di olio", "2", "cucchiai", "olio"],
["2 cucchiaini di sale", "2", "cucchiaini", "sale"],
["1 cucchiaio e mezzo di farina", "", "", "1 cucchiaio e mezzo di farina"],
["200–250 ml di acqua", "200–250", "ml", "acqua"],
["200-250 ml di acqua", "200–250", "ml", "acqua"],
["200—250 ml di acqua", "200–250", "ml", "acqua"],
["200 - 250 ml di acqua", "200–250", "ml", "acqua"],
["200–250ml di acqua", "200–250", "ml", "acqua"],
["1,5–2 l di acqua", "1.5–2", "l", "acqua"],
["1,5–2,5 l di acqua", "1.5–2.5", "l", "acqua"],
["2 – 3 uova", "2–3", "", "uova"],
["3-4 zucchine", "3–4", "", "zucchine"],
["20 g di farina + 30 g di acqua", "", "", "20 g di farina + 30 g di acqua"],
["1 cucchiaio e mezzo di farina di ceci + 3 cucchiai di acqua", "", "", "1 cucchiaio e mezzo di farina di ceci + 3 cucchiai di acqua"],
];

for (const [original, quantity, unit, name] of cases) {
  Deno.test(`Ingredient import: ${original}`, () => {
    const result = recipeImportDraftToFormValues({
      title: "Ricetta di test",
      ingredients: [original],
      steps: ["Preparazione di test"],
      sourceUrl: "https://example.com/recipe",
    });

    const ingredient = result.ingredients[0];

    equal(ingredient.quantity, quantity);
    equal(ingredient.unit, unit);
    equal(ingredient.name, name);
  });
}