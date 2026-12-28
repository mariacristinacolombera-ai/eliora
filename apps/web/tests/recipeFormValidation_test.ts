import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  validateRecipeForm,
  type RecipeFormValidationValues,
} from "../src/lib/recipeFormValidation";

const validValues: RecipeFormValidationValues = {
  title: "Focaccia",
  category: "pane",
  requiresInstagramReview: false,
  instagramImportReviewed: false,
  isEditing: false,
  status: "saved",
  firstPreparationDate: "",
};

function getErrorFields(
  overrides: Partial<RecipeFormValidationValues> = {},
) {
  return validateRecipeForm({
    ...validValues,
    ...overrides,
  }).map((error) => error.field);
}

Deno.test("accepts a valid recipe", () => {
  assertEquals(getErrorFields(), []);
});

Deno.test("requires a recipe title", () => {
  assertEquals(getErrorFields({ title: "" }), ["title"]);
});

Deno.test("rejects a whitespace-only title", () => {
  assertEquals(getErrorFields({ title: "   " }), ["title"]);
});

Deno.test("requires a category", () => {
  assertEquals(getErrorFields({ category: "" }), ["category"]);
});

Deno.test("rejects a whitespace-only category", () => {
  assertEquals(getErrorFields({ category: "   " }), ["category"]);
});

Deno.test("requires Instagram review when applicable", () => {
  assertEquals(
    getErrorFields({ requiresInstagramReview: true }),
    ["instagramReview"],
  );
});

Deno.test("accepts a reviewed Instagram import", () => {
  assertEquals(
    getErrorFields({
      requiresInstagramReview: true,
      instagramImportReviewed: true,
    }),
    [],
  );
});

Deno.test("requires a preparation date for a new tried recipe", () => {
  assertEquals(
    getErrorFields({ status: "tried" }),
    ["firstPreparationDate"],
  );
});

Deno.test("rejects a whitespace-only preparation date", () => {
  assertEquals(
    getErrorFields({
      status: "tried",
      firstPreparationDate: "   ",
    }),
    ["firstPreparationDate"],
  );
});

Deno.test("accepts a tried recipe with a preparation date", () => {
  assertEquals(
    getErrorFields({
      status: "tried",
      firstPreparationDate: "2026-12-28",
    }),
    [],
  );
});

Deno.test("does not require a new preparation date when editing", () => {
  assertEquals(
    getErrorFields({
      isEditing: true,
      status: "tried",
    }),
    [],
  );
});

Deno.test("returns all missing fields in page order", () => {
  assertEquals(
    getErrorFields({
      title: "",
      category: "",
      requiresInstagramReview: true,
      status: "tried",
    }),
    [
      "instagramReview",
      "title",
      "category",
      "firstPreparationDate",
    ],
  );
});

Deno.test("removes errors when the corresponding fields are corrected", () => {
  assertEquals(
    getErrorFields({
      title: "Focaccia",
      category: "",
      requiresInstagramReview: true,
      instagramImportReviewed: true,
      status: "tried",
      firstPreparationDate: "2026-12-28",
    }),
    ["category"],
  );
});