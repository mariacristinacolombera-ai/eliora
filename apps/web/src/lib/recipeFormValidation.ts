import type { RecipeStatus } from "../domain/Recipe";

export type RecipeFormValidationValues = {
  title: string;
  category: string;
  requiresInstagramReview: boolean;
  instagramImportReviewed: boolean;
  isEditing: boolean;
  status: RecipeStatus;
  firstPreparationDate: string;
};

export type RecipeFormField =
  | "title"
  | "category"
  | "instagramReview"
  | "firstPreparationDate";

export type RecipeFormError = {
  field: RecipeFormField;
  message: string;
};

export function validateRecipeForm(
  values: RecipeFormValidationValues,
): RecipeFormError[] {
  const errors: RecipeFormError[] = [];

  if (
    values.requiresInstagramReview &&
    !values.instagramImportReviewed
  ) {
    errors.push({
      field: "instagramReview",
      message: "Conferma la revisione della ricetta importata.",
    });
  }

  if (!values.title.trim()) {
    errors.push({
      field: "title",
      message: "Inserisci il nome della ricetta.",
    });
  }

  if (!values.category.trim()) {
    errors.push({
      field: "category",
      message: "Seleziona una categoria.",
    });
  }

  if (
    !values.isEditing &&
    values.status === "tried" &&
    !values.firstPreparationDate.trim()
  ) {
    errors.push({
      field: "firstPreparationDate",
      message: "Inserisci la data della prima preparazione.",
    });
  }

  return errors;
}