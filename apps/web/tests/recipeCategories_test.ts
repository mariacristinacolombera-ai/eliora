import {
  recipeCategories,
  getRecipeCategoryLabel,
} from "../src/domain/recipeCategories.ts";

declare const Deno: {
  test(name: string, fn: () => void): void;
};

function assertEquals<T>(actual: T, expected: T): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Atteso: ${JSON.stringify(expected)}, ricevuto: ${JSON.stringify(actual)}`,
    );
  }
}

Deno.test("Pane mantiene il proprio identificativo", () => {
  const category = recipeCategories.find(
    (item) => item.id === "pane",
  );

  assertEquals(category?.label, "Pane e lievitati");
});

Deno.test("Etichetta della categoria pane", () => {
  assertEquals(
    getRecipeCategoryLabel("pane"),
    "Pane e lievitati",
  );
});

Deno.test("Categoria storica con iniziale maiuscola", () => {
  assertEquals(
    getRecipeCategoryLabel("Pane"),
    "Pane e lievitati",
  );
});

Deno.test("Categoria con spazi e maiuscole", () => {
  assertEquals(
    getRecipeCategoryLabel(" PANE "),
    "Pane e lievitati",
  );
});

Deno.test("Etichette delle altre categorie preservate", () => {
  assertEquals(
    ["primo", "secondo", "contorno", "dolce", "colazione", "merenda"]
      .map(getRecipeCategoryLabel),
    ["Primo", "Secondo", "Contorno", "Dolce", "Colazione", "Merenda"],
  );
});

Deno.test("Categoria sconosciuta preservata", () => {
  assertEquals(
    getRecipeCategoryLabel("Categoria personalizzata"),
    "Categoria personalizzata",
  );
});

Deno.test("Identificativi delle categorie univoci", () => {
  const ids = recipeCategories.map((item) => item.id);

  assertEquals(new Set(ids).size, ids.length);
});

Deno.test("Nessuna nuova categoria duplicata per i lievitati", () => {
  assertEquals(
    recipeCategories
      .filter((item) => item.label === "Pane e lievitati")
      .map((item) => item.id),
    ["pane"],
  );
});