import type { Recipe, RecipePhoto, RecipePreparation, RecipeStatus } from "../domain/Recipe";
import type { RecipeImportFormValues } from "./recipeImport";

type RecipeFormValues = RecipeImportFormValues & {
  category: string;
  tags: string[];
  sourceName: string;
  status: RecipeStatus;
  restValue: string;
  restUnit: "minutes" | "hours";
  restOvernight: boolean;
  memory: string;
  firstPreparationDate: string;
  firstPreparationOutcome: RecipePreparation["outcome"] | "";
};

function dateInputToPreparedAt(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12).toISOString();
}

export function buildRecipeFormPayload(
  values: RecipeFormValues,
  options: {
    id: string;
    editing?: Recipe;
    parentRecipeId?: string;
    photo?: RecipePhoto;
    removeExistingCover?: boolean;
  },
): Recipe {
  const { editing, photo } = options;
  const { status, restOvernight, restValue } = values;
  const quantity = values.yieldQuantity.trim();
  const name = values.sourceName.trim();
  const url = values.sourceUrl.trim();
  const coverId = editing?.coverPhotoId;
  const replaceCover = Boolean(photo || options.removeExistingCover);
  const keepCover = editing?.preparations?.some(entry => entry.photoId === coverId);
  const photos = (editing?.photos ?? []).filter(entry =>
    !replaceCover || keepCover || entry.id !== coverId
  );
  if (photo) photos.push(photo);

  const preparations = [...(editing?.preparations ?? [])];
  if (!editing && status === "tried") {
    preparations.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      preparedAt: dateInputToPreparedAt(values.firstPreparationDate),
      outcome: values.firstPreparationOutcome || undefined,
      memory: values.memory.trim() || undefined,
      photoId: photo?.id,
    });
  }

  return {
    ...(editing ?? { id: options.id, parentRecipeId: options.parentRecipeId }),
    title: values.title.trim(),
    category: values.category,
    tags: values.tags,
    notes: values.notes.trim() || undefined,
    servings: values.servings.trim() || undefined,
    yield: quantity ? { quantity, unit: values.yieldUnit.trim() || undefined } : undefined,
    timing: {
      prepMinutes: values.prepMinutes ? Number(values.prepMinutes) : undefined,
      cookMinutes: values.cookMinutes ? Number(values.cookMinutes) : undefined,
      rest: restOvernight || restValue
        ? {
            value: restOvernight ? undefined : Number(restValue),
            unit: restOvernight ? undefined : values.restUnit,
            overnight: restOvernight || undefined,
          }
        : undefined,
    },
    ingredients: values.ingredients
      .filter(ingredient => ingredient.name.trim())
      .map(ingredient => ({
        ...ingredient,
        quantity: ingredient.quantity.trim(),
        unit: ingredient.unit.trim(),
        name: ingredient.name.trim(),
      })),
    steps: values.steps
      .filter(step => step.text.trim())
      .map(step => ({ ...step, text: step.text.trim() })),
    status,
    source: name || url ? { name: name || undefined, url: url || undefined } : undefined,
    photos: photos.length ? photos : undefined,
    coverPhotoId: replaceCover ? photo?.id : coverId,
    preparations,
  };
}
