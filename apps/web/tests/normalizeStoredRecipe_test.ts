import { normalizeStoredRecipe } from "../src/lib/normalizeStoredRecipe.ts";
import { normalizeRecipe } from "../src/domain/normalizeRecipe.ts";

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

const validRecipe = {
  id: "test-1",
  title: "Ricetta di prova",
  category: "Secondo",
  tags: [],
  status: "saved",
  ingredients: [],
  steps: [],
  preparations: [],
};

const databaseDate = "2026-12-25T16:32:00.000Z";

Deno.test("Ricetta valida con data di creazione Supabase", () => {
  const result = normalizeStoredRecipe(validRecipe, databaseDate);

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe essere valida");
  }

  assertEquals(result.recipe.createdAt, databaseDate);
  assertEquals(result.recipe.title, validRecipe.title);
});

Deno.test("La data Supabase prevale sulla data nel JSON", () => {
  const result = normalizeStoredRecipe(
    {
      ...validRecipe,
      createdAt: "2025-01-01T10:00:00.000Z",
    },
    databaseDate,
  );

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe essere valida");
  }

  assertEquals(result.recipe.createdAt, databaseDate);
});

Deno.test("Data Supabase non valida omessa con diagnostica", () => {
  const result = normalizeStoredRecipe(
    validRecipe,
    "data-non-valida",
  );

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe rimanere valida");
  }

  assertEquals(result.recipe.createdAt, undefined);
  assertEquals(
    result.issues.some((issue) => issue.path === "createdAt"),
    true,
  );
});

Deno.test("Data Supabase mancante non viene inventata", () => {
  const result = normalizeStoredRecipe(validRecipe, undefined);

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe rimanere valida");
  }

  assertEquals(result.recipe.createdAt, undefined);
});

Deno.test("Data Supabase nulla non viene inventata", () => {
  const result = normalizeStoredRecipe(validRecipe, null);

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe rimanere valida");
  }

  assertEquals(result.recipe.createdAt, undefined);
});

Deno.test("Data Supabase non valida non recupera quella dal JSON", () => {
  const result = normalizeStoredRecipe(
    {
      ...validRecipe,
      createdAt: databaseDate,
    },
    "data-non-valida",
  );

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe rimanere valida");
  }

  assertEquals(result.recipe.createdAt, undefined);
});

const malformedInputs: { label: string; value: unknown }[] = [
  { label: "null", value: null },
  { label: "undefined", value: undefined },
  { label: "stringa", value: "ricetta" },
  { label: "numero", value: 42 },
  { label: "booleano", value: true },
  { label: "array vuoto", value: [] },
  { label: "array di oggetti", value: [validRecipe] },
];

for (const { label, value } of malformedInputs) {
  Deno.test(`Dato malformato: ${label}`, () => {
    const result = normalizeStoredRecipe(value, databaseDate);

    assertEquals(result.ok, false);
    assertEquals(result, normalizeRecipe(value));
  });
}

Deno.test("Oggetto privo dei campi obbligatori", () => {
  const result = normalizeStoredRecipe({}, databaseDate);

  assertEquals(result.ok, false);
});

Deno.test("Il JSON originale non viene modificato", () => {
  const input = {
    ...validRecipe,
    createdAt: "2025-01-01T10:00:00.000Z",
  };

  const original = JSON.stringify(input);

  normalizeStoredRecipe(input, databaseDate);

  assertEquals(JSON.stringify(input), original);
});