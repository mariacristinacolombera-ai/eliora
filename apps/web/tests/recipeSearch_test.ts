import type { Recipe } from "../src/domain/Recipe.ts";
import { searchRecipes } from "../src/lib/recipeSearch.ts";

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

const recipes: Recipe[] = [
  {
    id: "1",
    title: "Würstel di tofu",
    category: "Secondo",
    tags: ["Vegetariana", "Meal prep"],
    status: "tried",
    ingredients: [
      { id: "i1", quantity: "200", unit: "g", name: "Tofu" },
      { id: "i2", quantity: "30", unit: "g", name: "Fecola di patate" },
    ],
    steps: [],
    preparations: [],
  },
  {
    id: "2",
    title: "Pancakes",
    category: "Colazione",
    tags: ["Meal prep"],
    status: "tried",
    ingredients: [
      { id: "i3", quantity: "1", unit: "", name: "Banana" },
      { id: "i4", quantity: "10", unit: "g", name: "Cacao" },
    ],
    steps: [],
    preparations: [],
  },
  {
    id: "3",
    title: "Polpette vegetali",
    category: "Secondo",
    tags: ["Vegetariana"],
    status: "saved",
    ingredients: [
      { id: "i5", quantity: "150", unit: "g", name: "Tofu affumicato" },
      { id: "i6", quantity: "50", unit: "g", name: "Lenticchie rosse" },
    ],
    steps: [],
    preparations: [],
  },
];

const cases: {
  description: string;
  query: string;
  expected: string[];
}[] = [
  { description: "Titolo", query: "pancakes", expected: ["2"] },
  { description: "Ingrediente", query: "lenticchie", expected: ["3"] },
  { description: "Titolo e ingredienti", query: "tofu", expected: ["1", "3"] },
  { description: "Categoria", query: "secondo", expected: ["1", "3"] },
  { description: "Tag", query: "vegetariana", expected: ["1", "3"] },
  { description: "Tag composto", query: "meal prep", expected: ["1", "2"] },
  { description: "Maiuscole", query: "TOFU", expected: ["1", "3"] },
  { description: "Accenti nel titolo", query: "wurstel", expected: ["1"] },
  { description: "Accenti nella ricerca", query: "càcao", expected: ["2"] },
  { description: "Ingredienti multipli", query: "banana cacao", expected: ["2"] },
  { description: "Ordine inverso", query: "cacao banana", expected: ["2"] },
  { description: "Campi differenti", query: "vegetariana tofu", expected: ["1", "3"] },
  { description: "Titolo e ingrediente", query: "polpette lenticchie", expected: ["3"] },
  { description: "Spazi superflui", query: "  tofu   affumicato  ", expected: ["3"] },
  { description: "Corrispondenza parziale", query: "lentic", expected: ["3"] },
  { description: "Termine mancante", query: "tofu banana", expected: [] },
  { description: "Nessun risultato", query: "xyz123", expected: [] },
  { description: "Ricerca vuota", query: "", expected: ["1", "2", "3"] },
  { description: "Solo spazi", query: "   ", expected: ["1", "2", "3"] },
];

for (const { description, query, expected } of cases) {
  Deno.test(`searchRecipes - ${description}`, () => {
    const result = searchRecipes(recipes, query);

    assertEquals(
      result.map((recipe) => recipe.id),
      expected,
    );
  });
}

Deno.test("searchRecipes - Ricettario vuoto", () => {
  assertEquals(searchRecipes([], "tofu"), []);
});

Deno.test("searchRecipes - Non modifica le ricette originali", () => {
  const original = JSON.stringify(recipes);

  searchRecipes(recipes, "tofu");

  assertEquals(JSON.stringify(recipes), original);
});

const breadRecipe: Recipe = {
  id: "bread",
  title: "Focaccia",
  category: "pane",
  tags: [],
  status: "saved",
  ingredients: [],
  steps: [],
  preparations: [],
};

const categorySearchQueries = [
  "pane",
  "lievitati",
  "pane e lievitati",
  "focaccia lievitati",
  "LIEVITATI",
];

for (const query of categorySearchQueries) {
  Deno.test(`Ricerca categoria rinominata - ${query}`, () => {
    const result = searchRecipes(
      [...recipes, breadRecipe],
      query,
    );

    assertEquals(
      result.map((recipe) => recipe.id),
      ["bread"],
    );
  });
}

Deno.test("La ricerca non modifica la categoria persistente", () => {
  searchRecipes([breadRecipe], "lievitati");

  assertEquals(breadRecipe.category, "pane");
});