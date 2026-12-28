import type { Recipe } from "../src/domain/Recipe.ts";
import {
  createEmptyRecipeFilters,
  filterRecipes,
  getRecipeFilterOptions,
  countActiveRecipeFilters,
} from "../src/lib/recipeFilters.ts";
import { searchRecipes } from "../src/lib/recipeSearch.ts";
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

const recipes: Recipe[] = [
  {
    id: "1",
    title: "Würstel di tofu",
    category: "Secondo",
    tags: ["Vegetariana", "Meal prep"],
    status: "tried",
    ingredients: [],
    steps: [],
    preparations: [],
  },
  {
    id: "2",
    title: "Pancakes",
    category: "Colazione",
    tags: ["Meal prep"],
    status: "tried",
    ingredients: [],
    steps: [],
    preparations: [],
  },
  {
    id: "3",
    title: "Cotolette di lenticchie",
    category: "Secondo",
    tags: ["Vegetariana", "Meal prep"],
    status: "saved",
    ingredients: [],
    steps: [],
    preparations: [],
  },
  {
    id: "4",
    title: "Riso pilaf",
    category: "Primo",
    tags: ["Etnico"],
    status: "saved",
    ingredients: [],
    steps: [],
    preparations: [],
  },
  {
    id: "5",
    title: "Tofu croccante",
    category: "Secondo",
    tags: ["Vegetariana", "Etnico"],
    status: "saved",
    ingredients: [],
    steps: [],
    preparations: [],
  },
];

function ids(items: Recipe[]): string[] {
  return items.map((recipe) => recipe.id);
}

Deno.test("Nessun filtro restituisce tutte le ricette", () => {
  assertEquals(
    ids(filterRecipes(recipes, createEmptyRecipeFilters())),
    ["1", "2", "3", "4", "5"],
  );
});

Deno.test("Filtro per una categoria", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["Secondo"];

  assertEquals(ids(filterRecipes(recipes, filters)), ["1", "3", "5"]);
});

Deno.test("Categorie multiple applicate con logica OR", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["Primo", "Colazione"];

  assertEquals(ids(filterRecipes(recipes, filters)), ["2", "4"]);
});

Deno.test("Filtro per un tag", () => {
  const filters = createEmptyRecipeFilters();
  filters.tags = ["Vegetariana"];

  assertEquals(ids(filterRecipes(recipes, filters)), ["1", "3", "5"]);
});

Deno.test("Tag multipli applicati con logica AND", () => {
  const filters = createEmptyRecipeFilters();
  filters.tags = ["Vegetariana", "Meal prep"];

  assertEquals(ids(filterRecipes(recipes, filters)), ["1", "3"]);
});

Deno.test("Filtro per ricette già preparate", () => {
  const filters = createEmptyRecipeFilters();
  filters.status = "tried";

  assertEquals(ids(filterRecipes(recipes, filters)), ["1", "2"]);
});

Deno.test("Filtro per ricette da provare", () => {
  const filters = createEmptyRecipeFilters();
  filters.status = "saved";

  assertEquals(ids(filterRecipes(recipes, filters)), ["3", "4", "5"]);
});

Deno.test("Combinazione di categoria, tag e stato", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["Secondo"];
  filters.tags = ["Vegetariana", "Meal prep"];
  filters.status = "saved";

  assertEquals(ids(filterRecipes(recipes, filters)), ["3"]);
});

Deno.test("Combinazione senza risultati", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["Colazione"];
  filters.tags = ["Etnico"];

  assertEquals(ids(filterRecipes(recipes, filters)), []);
});

Deno.test("Categoria inesistente", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["Dolce"];

  assertEquals(ids(filterRecipes(recipes, filters)), []);
});

Deno.test("Tag inesistente", () => {
  const filters = createEmptyRecipeFilters();
  filters.tags = ["Inesistente"];

  assertEquals(ids(filterRecipes(recipes, filters)), []);
});

Deno.test("Opzioni dinamiche ordinate e senza duplicati", () => {
  assertEquals(getRecipeFilterOptions(recipes), {
    categories: ["Colazione", "Primo", "Secondo"],
    tags: ["Etnico", "Meal prep", "Vegetariana"],
  });
});

Deno.test("Opzioni ricavate da un archivio vuoto", () => {
  assertEquals(getRecipeFilterOptions([]), {
    categories: [],
    tags: [],
  });
});

Deno.test("Filtraggio di un archivio vuoto", () => {
  assertEquals(
    filterRecipes([], createEmptyRecipeFilters()),
    [],
  );
});

Deno.test("Conteggio senza filtri attivi", () => {
  assertEquals(
    countActiveRecipeFilters(createEmptyRecipeFilters()),
    0,
  );
});

Deno.test("Conteggio di più filtri attivi", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["Primo", "Secondo"];
  filters.tags = ["Vegetariana"];
  filters.status = "saved";

  assertEquals(countActiveRecipeFilters(filters), 4);
});

Deno.test("Creazione di filtri vuoti indipendenti", () => {
  const first = createEmptyRecipeFilters();
  const second = createEmptyRecipeFilters();

  first.categories.push("Secondo");
  first.tags.push("Vegetariana");
  first.status = "saved";

  assertEquals(second, {
    categories: [],
    tags: [],
    status: "all",
  });
});

Deno.test("Il filtraggio non modifica ricette o filtri", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["Secondo"];
  filters.tags = ["Vegetariana"];

  const originalRecipes = JSON.stringify(recipes);
  const originalFilters = JSON.stringify(filters);

  filterRecipes(recipes, filters);
  getRecipeFilterOptions(recipes);

  assertEquals(JSON.stringify(recipes), originalRecipes);
  assertEquals(JSON.stringify(filters), originalFilters);
});

Deno.test("Integrazione di ricerca, filtri e ordinamento", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["Secondo"];
  filters.tags = ["Vegetariana"];

  const searched = searchRecipes(recipes, "tofu");
  const filtered = filterRecipes(searched, filters);
  const sorted = sortRecipes(filtered, "title-asc");

  assertEquals(ids(sorted), ["5", "1"]);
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

Deno.test("Filtro della categoria rinominata tramite ID originale", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["pane"];

  assertEquals(
    ids(filterRecipes([...recipes, breadRecipe], filters)),
    ["bread"],
  );
});

Deno.test("Opzioni dei filtri mantengono gli identificativi originali", () => {
  assertEquals(
    getRecipeFilterOptions([...recipes, breadRecipe]).categories,
    ["Colazione", "pane", "Primo", "Secondo"],
  );
});

Deno.test("Nessuna duplicazione del filtro pane", () => {
  const secondBreadRecipe: Recipe = {
    ...breadRecipe,
    id: "bread-2",
    title: "Pizza",
  };

  assertEquals(
    getRecipeFilterOptions([
      breadRecipe,
      secondBreadRecipe,
    ]).categories,
    ["pane"],
  );
});

Deno.test("Integrazione ricerca per etichetta e filtro per ID", () => {
  const filters = createEmptyRecipeFilters();
  filters.categories = ["pane"];

  const searched = searchRecipes(
    [...recipes, breadRecipe],
    "lievitati",
  );

  assertEquals(
    ids(filterRecipes(searched, filters)),
    ["bread"],
  );
});