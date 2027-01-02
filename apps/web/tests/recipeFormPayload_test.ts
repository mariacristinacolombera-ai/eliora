import { assert, assertEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import type { Recipe } from "../src/domain/Recipe.ts";
import { buildRecipeFormPayload } from "../src/lib/recipeFormPayload.ts";
import { recipeImportDraftToFormValues } from "../src/lib/recipeImport.ts";
import { prepareRecipeWrite, readRecipeRow, RecipeSaveError } from "../src/lib/recipePersistence.ts";

const userId = "user-a";
const id = "recipe-1";
const photo = { id: "cover", storagePath: "user-a/recipe-1/cover.webp" };
const values = {
  title: "Pane", category: "pane", tags: [], status: "saved" as const,
  servings: "", notes: "", sourceName: "", sourceUrl: "",
  yieldQuantity: "", yieldUnit: "", prepMinutes: "", cookMinutes: "",
  restValue: "", restUnit: "minutes" as const, restOvernight: false,
  firstPreparationDate: "2026-12-25", firstPreparationOutcome: "" as const, memory: "",
  ingredients: [{ id: "i", name: "farina", quantity: "100", unit: "g" }],
  steps: [{ id: "s", text: "Impasta" }],
};

function stored(data: unknown): Recipe {
  const result = readRecipeRow({
    id, data, revision: 3, created_at: "2026-12-20T12:00:00Z", updated_at: null,
  }, userId);
  assert(result.ok);
  return result.recipe;
}

for (const field of ["quantity", "unit", "name", "text"] as const) {
  Deno.test(`Creazione e modifica con whitespace ai bordi di ${field}`, () => {
    const base = stored(buildRecipeFormPayload(values, { id }));
    for (const edge of [" ", "\t", "\n", "\r\n"]) {
      const input = structuredClone(values);
      const content = "uno  due\n  tre\tquattro";
      if (field === "text") input.steps[0].text = edge + content + edge;
      else input.ingredients[0][field] = edge + content + edge;
      for (const editing of [undefined, base]) {
        const recipe = buildRecipeFormPayload(input, { id, editing });
        const { data, match } = prepareRecipeWrite(recipe, userId);
        assertEquals(match?.revision, editing ? 3 : undefined);
        assertEquals(field === "text" ? recipe.steps[0].text : recipe.ingredients[0][field], content);
        assertEquals(data.steps, recipe.steps);
        assertEquals(data.ingredients, recipe.ingredients);
      }
    }
  });
}

Deno.test("Instagram senza porzioni e procedimento, completato come già preparato", () => {
  const imported = recipeImportDraftToFormValues({
    title: "Focaccia", ingredients: ["200 g farina", "sale"], steps: [],
    originalCaption: "Focaccia con sale", sourceUrl: "https://www.instagram.com/p/test/",
  });
  assertEquals(imported.servings, "");
  assertEquals(imported.steps[0].text, "");
  const input = {
    ...values, ...imported, status: "tried" as const, sourceName: "Instagram",
    servings: " 4 ", notes: " Cuocere a forno caldo ", memory: " Prima prova ",
    firstPreparationOutcome: "liked" as const,
    ingredients: [
      { ...imported.ingredients[0], quantity: " 250 ", unit: "\tg ", name: " farina  integrale\n" },
      imported.ingredients[1],
    ],
    steps: [{ ...imported.steps[0], text: "\n Impasta\n  e lascia riposare \t" }],
  };
  const recipe = buildRecipeFormPayload(input, { id, photo });
  const { data } = prepareRecipeWrite(recipe, userId);
  assertEquals(data.ingredients, [
    { id: imported.ingredients[0].id, quantity: "250", unit: "g", name: "farina  integrale" },
    imported.ingredients[1],
  ]);
  assertEquals(data.steps, [{ id: imported.steps[0].id, text: "Impasta\n  e lascia riposare" }]);
  assertEquals(data.servings, "4");
  assertEquals(data.notes, "Cuocere a forno caldo");
  assertEquals(data.coverPhotoId, photo.id);
  assertEquals(data.photos, [photo]);
  const [first] = recipe.preparations;
  assert(first.id && first.preparedAt);
  assertEquals(new Date(first.preparedAt).getDate(), 25);
  assertEquals(first.memory, "Prima prova");
  assertEquals(first.photoId, photo.id);
  assertEquals(first.outcome, "liked");
  assertEquals(input.ingredients[0].quantity, " 250 ");
});

Deno.test("Variante, righe vuote e campi facoltativi", () => {
  const salt = { id: "salt", name: " sale ", quantity: " \t", unit: "\n" };
  const step = { id: "step", text: " Mescola " };
  const variant = buildRecipeFormPayload({
    ...values,
    ingredients: [salt, { ...salt, id: "empty", name: " \t" }, ...values.ingredients],
    steps: [{ id: "blank", text: "\n" }, step, ...values.steps],
  }, { id, parentRecipeId: "parent" });
  const { data, match } = prepareRecipeWrite(variant, userId);
  assertEquals(match, undefined);
  assertEquals(data.parentRecipeId, "parent");
  assertEquals(data.ingredients, [{ ...salt, name: "sale", quantity: "", unit: "" }, ...values.ingredients]);
  assertEquals(data.steps, [{ ...step, text: "Mescola" }, ...values.steps]);
});

Deno.test("Le proprietà aggiuntive raggiungono il controllo di sicurezza intatte", () => {
  const ingredient = { ...values.ingredients[0], name: " sale ", extra: 1 };
  const step = { ...values.steps[0], text: " Mescola ", extra: 2 };
  const recipe = buildRecipeFormPayload({
    ...values, ingredients: [ingredient], steps: [step],
  }, { id });
  assertEquals(recipe.ingredients, [{ ...ingredient, name: "sale" }]);
  assertEquals(recipe.steps, [{ ...step, text: "Mescola" }]);
  assertThrows(() => prepareRecipeWrite(recipe, userId), RecipeSaveError);
});

Deno.test("Creazione e modifica saved e tried con e senza foto, tempi assenti o zero", () => {
  for (const status of ["saved", "tried"] as const) {
    for (const cover of [undefined, photo]) {
      for (const minutes of ["", "0"]) {
        const input = { ...values, status, prepMinutes: minutes, cookMinutes: minutes };
        const recipe = buildRecipeFormPayload(input, { id, photo: cover });
        const { data } = prepareRecipeWrite(recipe, userId);
        assertEquals(data.timing, minutes ? { prepMinutes: 0, cookMinutes: 0 } : {});
        assertEquals(recipe.preparations.length, status === "tried" ? 1 : 0);
        assertEquals(recipe.preparations[0]?.photoId, status === "tried" ? cover?.id : undefined);
        const editing = stored(data);
        const replacement = { ...photo, id: "new", storagePath: "user-a/recipe-1/new.webp" };
        const edited = buildRecipeFormPayload({ ...input, title: "Pane nuovo" }, {
          id, editing, photo: cover && replacement,
        });
        const update = prepareRecipeWrite(edited, userId);
        assertEquals(update.match?.revision, 3);
        assertEquals(edited.preparations, editing.preparations);
        assertEquals(edited.photos, !cover ? undefined : status === "tried" ? [photo, replacement] : [replacement]);
      }
    }
  }
});

Deno.test("Modifica indipendente conserva il JSON legacy e blocca modifiche ai rami protetti", () => {
  const legacy = {
    ...buildRecipeFormPayload(values, { id }),
    ingredients: [{ ...values.ingredients[0], name: " farina ", extra: 5 }],
    future: { original: true },
  };
  const editing = stored(legacy);
  const changed = buildRecipeFormPayload({ ...values, notes: "Consiglio" }, { id, editing });
  const { data } = prepareRecipeWrite(changed, userId);
  assertEquals(data.ingredients, legacy.ingredients);
  assertEquals(data.future, legacy.future);
  assertThrows(() => prepareRecipeWrite({ ...changed, ingredients: [] }, userId), RecipeSaveError);
});

Deno.test("Il controllo diretto blocca testo grezzo, ID duplicati e riferimenti incoerenti", () => {
  const recipe = buildRecipeFormPayload(values, { id });
  for (const invalid of [
    { ...recipe, steps: [{ id: "s", text: " raw " }] },
    { ...recipe, ingredients: [...recipe.ingredients, ...recipe.ingredients] },
    { ...recipe, coverPhotoId: "missing" },
    { ...recipe, preparations: [{ id: "p", photoId: "missing" }] },
  ]) {
    const error = assertThrows(() => prepareRecipeWrite(invalid, userId), RecipeSaveError);
    assertEquals(error.code, "unsafe_recipe_write");
  }
});
