import type { Recipe } from "../src/domain/Recipe.ts";
import { sortRecipes } from "../src/lib/recipeSorting.ts";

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

function makeRecipe(
  id: string,
  title: string,
  createdAt?: string,
  preparedDates: string[] = [],
): Recipe {
  return {
    id,
    title,
    createdAt,
    category: "Secondo",
    tags: [],
    status: preparedDates.length ? "tried" : "saved",
    ingredients: [],
    steps: [],
    preparations: preparedDates.map((preparedAt, index) => ({
      id: `${id}-${index}`,
      preparedAt,
    })),
  };
}

const recipes = [
  makeRecipe("1", "Würstel di tofu", "2026-08-26", [
    "2026-12-01",
    "2026-09-10",
  ]),
  makeRecipe("2", "Pancakes", "2026-10-14", [
    "2026-12-20",
  ]),
  makeRecipe("3", "Cotolette di lenticchie", "2026-07-10"),
  makeRecipe("4", "Éclair"),
  makeRecipe("5", "Banana bread", "data-non-valida"),
];

function ids(items: Recipe[]): string[] {
  return items.map((recipe) => recipe.id);
}

Deno.test("Ordina dalle ultime ricette aggiunte", () => {
  assertEquals(
    ids(sortRecipes(recipes, "newest")),
    ["2", "1", "3", "4", "5"],
  );
});

Deno.test("Ordina dalle prime ricette aggiunte", () => {
  assertEquals(
    ids(sortRecipes(recipes, "oldest")),
    ["3", "1", "2", "4", "5"],
  );
});

Deno.test("Ordina alfabeticamente A-Z", () => {
  assertEquals(
    ids(sortRecipes(recipes, "title-asc")),
    ["5", "3", "4", "2", "1"],
  );
});

Deno.test("Ordina alfabeticamente Z-A", () => {
  assertEquals(
    ids(sortRecipes(recipes, "title-desc")),
    ["1", "2", "4", "3", "5"],
  );
});

Deno.test("Ordina per ultima preparazione", () => {
  assertEquals(
    ids(sortRecipes(recipes, "last-prepared")),
    ["2", "1", "3", "4", "5"],
  );
});

Deno.test("Considera la preparazione più recente anche se non è l'ultima nell'array", () => {
  const items = [
    makeRecipe("a", "Ricetta A", undefined, [
      "2026-12-24",
      "2026-10-01",
    ]),
    makeRecipe("b", "Ricetta B", undefined, [
      "2026-11-15",
    ]),
  ];

  assertEquals(
    ids(sortRecipes(items, "last-prepared")),
    ["a", "b"],
  );
});

Deno.test("Ignora le date di preparazione non valide", () => {
  const items = [
    makeRecipe("a", "Ricetta A", undefined, ["non-valida"]),
    makeRecipe("b", "Ricetta B", undefined, ["2026-12-01"]),
  ];

  assertEquals(
    ids(sortRecipes(items, "last-prepared")),
    ["b", "a"],
  );
});

Deno.test("Ordina correttamente i numeri nei titoli", () => {
  const items = [
    makeRecipe("a", "Pane 10"),
    makeRecipe("b", "Pane 2"),
  ];

  assertEquals(
    ids(sortRecipes(items, "title-asc")),
    ["b", "a"],
  );
});

Deno.test("Mantiene l'ordine in caso di date identiche", () => {
  const items = [
    makeRecipe("a", "Ricetta A", "2026-12-01"),
    makeRecipe("b", "Ricetta B", "2026-12-01"),
  ];

  assertEquals(
    ids(sortRecipes(items, "newest")),
    ["a", "b"],
  );
});

Deno.test("Gestisce un elenco vuoto", () => {
  assertEquals(sortRecipes([], "newest"), []);
});

Deno.test("Non modifica l'elenco originale", () => {
  const original = JSON.stringify(recipes);

  sortRecipes(recipes, "newest");
  sortRecipes(recipes, "oldest");
  sortRecipes(recipes, "title-asc");
  sortRecipes(recipes, "title-desc");
  sortRecipes(recipes, "last-prepared");

  assertEquals(JSON.stringify(recipes), original);
});