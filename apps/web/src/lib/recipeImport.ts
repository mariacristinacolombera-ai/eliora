import type {
  Ingredient,
  RecipeStep,
} from "../domain/Recipe";

import type {
  RecipeImportDraft,
} from "../domain/RecipeImport";

export type RecipeImportFormValues = {
  title: string;
  notes: string;

  servings: string;
  yieldQuantity: string;
  yieldUnit: string;

  prepMinutes: string;
  cookMinutes: string;

  ingredients: Ingredient[];
  steps: RecipeStep[];

  sourceUrl: string;
};

function createImportFieldId(
  type: "ingredient" | "step",
  index: number,
) {
  return `import-${type}-${Date.now()}-${index}`;
}

function parseImportedIngredient(
  ingredient: string,
  index: number,
): Ingredient {
  const id = createImportFieldId("ingredient", index);
  const original = ingredient.trim();

  const fallback: Ingredient = {
    id,
    quantity: "",
    unit: "",
    name: original,
  };

  const normalized = original
    .replace(/^(?:1\/2|½)(?=\s|[a-z])/i, "0.5")
    .replace(/^(?:1\/4|¼)(?=\s|[a-z])/i, "0.25")
    .replace(/^(?:3\/4|¾)(?=\s|[a-z])/i, "0.75")
    .replace(/^(?:1\/8|⅛)(?=\s|[a-z])/i, "0.125");

  const match = normalized.match(
  /^(\d+(?:[.,]\d+)?(?:\s*[-–—]\s*\d+(?:[.,]\d+)?)?)\s*(kg|mg|g|ml|cl|dl|l|cucchiaio?|cucchiain[oi]|pizzico|pizzichi|fili|filo|spicchio|spicchi|bicchier[ei]|tazz[ae]|bustin[ae]|vasett[oi]|fett[ae]|pezz[oi]|ramett[oi]|foglie|foglia)\s+(.+)$/i,
);

  if (!match) {
    const countMatch = original.match(
  /^(\d+(?:\s*[-–—]\s*\d+)?)\s+((?:uovo|uova|tuorlo|tuorli|albume|albumi|banana|banane|mela|mele|pera|pere|limone|limoni|arancia|arance|avocado|carota|carote|zucchina|zucchine|patata|patate|cipolla|cipolle|pomodoro|pomodori|peperone|peperoni)\b.*)$/i,
);

    if (countMatch) {
      return {
        id,
        quantity: countMatch[1].replace(/\s*[-–—]\s*/g, "–"),
        unit: "",
        name: countMatch[2].trim(),
      };
    }

    return fallback;
  }

  const [, quantity, unit, rawName] = match;

  if (
    /^e\s+(?:mezzo|mezza|un\s+quarto|tre\s+quarti)\b/i.test(rawName) ||
    /\+\s*\d/.test(rawName)
  ) {
    return fallback;
  }

  const name = rawName
    .replace(/^(?:di\s+|d['’])/i, "")
    .trim();

  if (!name) {
    return fallback;
  }

  return {
    id,
   quantity: quantity
  .replace(/,/g, ".")
  .replace(/\s*[-–—]\s*/g, "–"),
    unit,
    name,
  };
}

export function recipeImportDraftToFormValues(
  draft: RecipeImportDraft,
): RecipeImportFormValues {
  return {
    title: draft.title ?? "",
    notes: "",

    servings: draft.servings ?? "",
    yieldQuantity: "",
    yieldUnit: "",

    prepMinutes: draft.prepMinutes?.toString() ?? "",
    cookMinutes: draft.cookMinutes?.toString() ?? "",

    ingredients:
      draft.ingredients.length > 0
        ? draft.ingredients.map((ingredient, index) =>
          parseImportedIngredient(ingredient, index)
        )
        : [
            {
              id: createImportFieldId("ingredient", 0),
              quantity: "",
              unit: "",
              name: "",
            },
          ],

    steps:
      draft.steps.length > 0
        ? draft.steps.map((step, index) => ({
            id: createImportFieldId("step", index),
            text: step,
          }))
        : [
            {
              id: createImportFieldId("step", 0),
              text: "",
            },
          ],

    sourceUrl: draft.sourceUrl,
  };
}