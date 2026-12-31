import { normalizeRecipe } from "../src/domain/normalizeRecipe.ts";
import { normalizeStoredRecipe } from "../src/lib/normalizeStoredRecipe.ts";

declare const Deno: {
  test(name: string, fn: () => void): void;
};

function assertEquals(actual: unknown, expected: unknown): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Atteso: ${JSON.stringify(expected)}, ricevuto: ${JSON.stringify(actual)}`,
    );
  }
}

const validRecipe = {
  id: "recipe-1",
  title: "Cotolette di lenticchie",
  category: "secondo",
  tags: [],
  status: "saved",
  ingredients: [],
  steps: [],
  preparations: [],
};

function normalizeWithStorage(storage: unknown) {
  const result = normalizeRecipe({
    ...validRecipe,
    storage,
  });

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe rimanere valida");
  }

  return result;
}

Deno.test("Ricetta precedente senza conservazione", () => {
  const result = normalizeRecipe(validRecipe);

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe essere valida");
  }

  assertEquals(result.recipe.storage, undefined);
  assertEquals(result.issues, []);
});

Deno.test("Array di conservazione vuoto", () => {
  const result = normalizeWithStorage([]);

  assertEquals(result.recipe.storage, undefined);
  assertEquals(result.issues, []);
});

Deno.test("Conservazione minima a temperatura ambiente", () => {
  const storage = [
    {
      id: "storage-1",
      type: "ambient",
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Conservazione in frigorifero con durata e note", () => {
  const storage = [
    {
      id: "storage-1",
      type: "fridge",
      duration: {
        value: 3,
        unit: "days",
      },
      notes: "Conservare in un contenitore chiuso.",
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Conservazione minima in freezer da crudo", () => {
  const storage = [
    {
      id: "storage-1",
      type: "freezer",
      state: "raw",
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Più modalità di conservazione indipendenti", () => {
  const storage = [
    {
      id: "storage-1",
      type: "fridge",
    },
    {
      id: "storage-2",
      type: "freezer",
      state: "raw",
    },
    {
      id: "storage-3",
      type: "freezer",
      state: "cooked",
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Conservazione con scongelamento completo", () => {
  const storage = [
    {
      id: "storage-1",
      type: "freezer",
      state: "raw",
      thawing: {
        method: "In frigorifero",
        duration: {
          min: 8,
          max: 12,
          unit: "hours",
        },
        notes: "Lasciare nel contenitore.",
      },
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Scongelamento con sole istruzioni testuali", () => {
  const storage = [
    {
      id: "storage-1",
      type: "freezer",
      state: "cooked",
      thawing: {
        notes: "Scongelare in frigorifero.",
      },
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Più metodi di rigenerazione per la stessa conservazione", () => {
  const storage = [
    {
      id: "storage-1",
      type: "freezer",
      state: "cooked",
      duration: {
        value: 2,
        unit: "months",
      },
      reheatingMethods: [
        {
          id: "method-1",
          tool: "pan",
          initialState: "frozen",
          duration: {
            min: 8,
            max: 10,
            unit: "minutes",
          },
          heatLevel: "medium",
          notes: "Girare a metà cottura.",
          tested: true,
        },
        {
          id: "method-2",
          tool: "air-fryer",
          initialState: "frozen",
          duration: {
            min: 10,
            unit: "minutes",
          },
          temperatureCelsius: 180,
          tested: false,
        },
        {
          id: "method-3",
          tool: "microwave",
          initialState: "thawed",
          powerWatts: 600,
          tested: false,
        },
      ],
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Rigenerazione da frigorifero senza stato iniziale", () => {
  const storage = [
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "microwave",
          powerWatts: 600,
          tested: true,
        },
      ],
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Strumento di rigenerazione personalizzato", () => {
  const storage = [
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "other",
          customTool: "Piastra teppanyaki",
          tested: false,
        },
      ],
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.issues, []);
});

Deno.test("Lettura della conservazione dal JSON Supabase", () => {
  const storage = [
    {
      id: "storage-1",
      type: "freezer",
      state: "cooked",
      duration: {
        value: 2,
        unit: "months",
      },
    },
  ];

  const databaseDate = "2026-12-29T10:00:00.000Z";

  const result = normalizeStoredRecipe(
    {
      ...validRecipe,
      storage,
    },
    databaseDate,
  );

  if (!result.ok) {
    throw new Error("La ricetta dovrebbe essere valida");
  }

  assertEquals(result.recipe.storage, storage);
  assertEquals(result.recipe.createdAt, databaseDate);
  assertEquals(result.issues, []);
});

Deno.test("Conservazione non rappresentata da un array", () => {
  const result = normalizeWithStorage("freezer");

  assertEquals(result.recipe.storage, undefined);
  assertEquals(
    result.issues.some(
      (issue) =>
        issue.path === "storage" &&
        issue.code === "invalid_array",
    ),
    true,
  );
});

Deno.test("Voce di conservazione non valida accanto a una valida", () => {
  const validStorage = {
    id: "storage-1",
    type: "fridge",
    notes: "Contenitore chiuso.",
  };

  const result = normalizeWithStorage([
    null,
    validStorage,
  ]);

  assertEquals(result.recipe.storage, [validStorage]);
  assertEquals(
    result.issues.some(
      (issue) => issue.path === "storage[0]",
    ),
    true,
  );
});

Deno.test("Tipo di conservazione sconosciuto", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "unknown",
    },
  ]);

  assertEquals(result.recipe.storage, undefined);
  assertEquals(
    result.issues.some(
      (issue) => issue.code === "invalid_storage_type",
    ),
    true,
  );
});

Deno.test("Freezer senza stato crudo o cotto", () => {
  const storage = [
    {
      id: "storage-1",
      type: "freezer",
      notes: "Dividere in porzioni.",
    },
  ];

  const result = normalizeWithStorage(storage);

  assertEquals(result.recipe.storage, storage);
  assertEquals(
    result.issues.some(
      (issue) => issue.code === "missing_storage_state",
    ),
    true,
  );
});

Deno.test("Stato di conservazione non valido", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "unknown",
      notes: "Dividere in porzioni.",
    },
  ]);

  assertEquals(result.recipe.storage?.[0]?.state, undefined);
  assertEquals(
    result.recipe.storage?.[0]?.notes,
    "Dividere in porzioni.",
  );
  assertEquals(
    result.issues.some(
      (issue) => issue.code === "invalid_storage_state",
    ),
    true,
  );
});

const invalidStorageDurations = [
  { label: "negativa", value: { value: -2, unit: "days" } },
  { label: "nulla", value: { value: 0, unit: "days" } },
  { label: "testuale", value: { value: "2", unit: "days" } },
  { label: "infinita", value: { value: Infinity, unit: "days" } },
  { label: "NaN", value: { value: NaN, unit: "days" } },
  { label: "unità errata", value: { value: 2, unit: "years" } },
  { label: "unità mancante", value: { value: 2 } },
  { label: "oggetto nullo", value: null },
];

for (const { label, value } of invalidStorageDurations) {
  Deno.test(`Durata di conservazione non valida: ${label}`, () => {
    const result = normalizeWithStorage([
      {
        id: "storage-1",
        type: "fridge",
        duration: value,
        notes: "Contenitore chiuso.",
      },
    ]);

    assertEquals(
      result.recipe.storage?.[0]?.duration,
      undefined,
    );

    assertEquals(
      result.recipe.storage?.[0]?.notes,
      "Contenitore chiuso.",
    );

    assertEquals(
      result.issues.some(
        (issue) =>
          issue.path === "storage[0].duration" &&
          issue.code === "invalid_storage_duration",
      ),
      true,
    );
  });
}

Deno.test("Durata di conservazione decimale positiva", () => {
  const duration = {
    value: 1.5,
    unit: "hours",
  };

  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "ambient",
      duration,
    },
  ]);

  assertEquals(result.recipe.storage?.[0]?.duration, duration);
  assertEquals(result.issues, []);
});

Deno.test("Intervallo di scongelamento invertito", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "raw",
      thawing: {
        method: "In frigorifero",
        duration: {
          min: 12,
          max: 8,
          unit: "hours",
        },
      },
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.thawing?.duration,
    undefined,
  );

  assertEquals(
    result.recipe.storage?.[0]?.thawing?.method,
    "In frigorifero",
  );

  assertEquals(
    result.issues.some(
      (issue) =>
        issue.path === "storage[0].thawing.duration" &&
        issue.code === "invalid_time_range",
    ),
    true,
  );
});

Deno.test("Scongelamento completamente vuoto", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "raw",
      thawing: {},
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.thawing,
    undefined,
  );

  assertEquals(result.issues, []);
});

Deno.test("Scongelamento non rappresentato da un oggetto", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "raw",
      thawing: "In frigorifero",
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.thawing,
    undefined,
  );

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "invalid_thawing",
    ),
    true,
  );
});

Deno.test("Metodi di rigenerazione non rappresentati da un array", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: "microwave",
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods,
    undefined,
  );

  assertEquals(
    result.issues.some(
      (issue) =>
        issue.path === "storage[0].reheatingMethods" &&
        issue.code === "invalid_array",
    ),
    true,
  );
});

Deno.test("Array di rigenerazione vuoto", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods,
    undefined,
  );

  assertEquals(result.issues, []);
});

Deno.test("Metodo di rigenerazione non valido accanto a uno valido", () => {
  const validMethod = {
    id: "method-1",
    tool: "pan",
    tested: true,
  };

  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [null, validMethod],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods,
    [validMethod],
  );

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "invalid_reheating_method",
    ),
    true,
  );
});

Deno.test("Strumento di rigenerazione sconosciuto", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "unknown",
        },
      ],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods,
    undefined,
  );

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "invalid_reheating_tool",
    ),
    true,
  );
});

Deno.test("Rigenerazione da freezer senza stato iniziale", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "cooked",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "pan",
          notes: "Girare durante la cottura.",
          tested: true,
        },
      ],
    },
  ]);

  const method =
    result.recipe.storage?.[0]?.reheatingMethods?.[0];

  assertEquals(method?.initialState, undefined);
  assertEquals(method?.notes, "Girare durante la cottura.");
  assertEquals(method?.tested, true);

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "missing_initial_state",
    ),
    true,
  );
});

Deno.test("Stato iniziale di rigenerazione non valido", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "cooked",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "oven",
          initialState: "unknown",
          tested: false,
        },
      ],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods?.[0]?.initialState,
    undefined,
  );

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "invalid_initial_state",
    ),
    true,
  );
});

Deno.test("Metodo senza indicazione di esperienza", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "steam",
        },
      ],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods?.[0]?.tested,
    false,
  );

  assertEquals(result.issues, []);
});

Deno.test("Indicazione di esperienza non valida", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "pan",
          tested: "true",
        },
      ],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods?.[0]?.tested,
    false,
  );

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "invalid_tested_flag",
    ),
    true,
  );
});

Deno.test("Temperatura di rigenerazione non valida", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "oven",
          temperatureCelsius: -180,
          notes: "Coprire durante la rigenerazione.",
          tested: false,
        },
      ],
    },
  ]);

  const method =
    result.recipe.storage?.[0]?.reheatingMethods?.[0];

  assertEquals(method?.temperatureCelsius, undefined);
  assertEquals(method?.notes, "Coprire durante la rigenerazione.");

  assertEquals(
    result.issues.some(
      (issue) =>
        issue.path ===
        "storage[0].reheatingMethods[0].temperatureCelsius" &&
        issue.code === "invalid_positive_number",
    ),
    true,
  );
});

Deno.test("Potenza del microonde non valida", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "microwave",
          powerWatts: 0,
          tested: false,
        },
      ],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods?.[0]?.powerWatts,
    undefined,
  );

  assertEquals(
    result.issues.some(
      (issue) =>
        issue.path ===
        "storage[0].reheatingMethods[0].powerWatts" &&
        issue.code === "invalid_positive_number",
    ),
    true,
  );
});

Deno.test("Intensità della padella non valida", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "pan",
          heatLevel: "maximum",
          tested: false,
        },
      ],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods?.[0]?.heatLevel,
    undefined,
  );

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "invalid_heat_level",
    ),
    true,
  );
});

Deno.test("Intervallo di rigenerazione invertito", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "cooked",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "air-fryer",
          initialState: "frozen",
          duration: {
            min: 15,
            max: 10,
            unit: "minutes",
          },
          temperatureCelsius: 180,
          tested: true,
        },
      ],
    },
  ]);

  const method =
    result.recipe.storage?.[0]?.reheatingMethods?.[0];

  assertEquals(method?.duration, undefined);
  assertEquals(method?.temperatureCelsius, 180);
  assertEquals(method?.initialState, "frozen");
  assertEquals(method?.tested, true);

  assertEquals(
    result.issues.some(
      (issue) =>
        issue.path ===
        "storage[0].reheatingMethods[0].duration" &&
        issue.code === "invalid_time_range",
    ),
    true,
  );
});

Deno.test("Identificativo di conservazione mancante", () => {
  const result = normalizeWithStorage([
    {
      type: "fridge",
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.id,
    "legacy-storage:recipe-1:0",
  );

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "generated_runtime_id",
    ),
    true,
  );
});

Deno.test("Identificativo di rigenerazione mancante", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          tool: "pan",
          tested: false,
        },
      ],
    },
  ]);

  assertEquals(
    result.recipe.storage?.[0]?.reheatingMethods?.[0]?.id,
    "legacy-reheating:storage-1:0",
  );

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "generated_runtime_id",
    ),
    true,
  );
});

Deno.test("Identificativi di conservazione duplicati", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
    },
    {
      id: "storage-1",
      type: "freezer",
      state: "raw",
    },
  ]);

  const ids = result.recipe.storage?.map(
    (entry) => entry.id,
  );

  assertEquals(ids?.[0], "storage-1");
  assertEquals(ids?.length, 2);
  assertEquals(new Set(ids).size, 2);

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "duplicate_id",
    ),
    true,
  );
});

Deno.test("Identificativi di rigenerazione duplicati", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          id: "method-1",
          tool: "pan",
          tested: true,
        },
        {
          id: "method-1",
          tool: "oven",
          tested: false,
        },
      ],
    },
  ]);

  const ids =
    result.recipe.storage?.[0]?.reheatingMethods?.map(
      (method) => method.id,
    );

  assertEquals(ids?.[0], "method-1");
  assertEquals(ids?.length, 2);
  assertEquals(new Set(ids).size, 2);

  assertEquals(
    result.issues.some(
      (issue) => issue.code === "duplicate_id",
    ),
    true,
  );
});

Deno.test("ID generato senza collisione con ID esistente", () => {
  const result = normalizeWithStorage([
    {
      type: "fridge",
    },
    {
      id: "legacy-storage:recipe-1:0",
      type: "ambient",
    },
  ]);

  const ids = result.recipe.storage?.map(
    (entry) => entry.id,
  );

  assertEquals(ids, [
    "legacy-storage:recipe-1:0:1",
    "legacy-storage:recipe-1:0",
  ]);
});

Deno.test("ID di rigenerazione generato senza collisioni", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "fridge",
      reheatingMethods: [
        {
          tool: "pan",
          tested: false,
        },
        {
          id: "legacy-reheating:storage-1:0",
          tool: "oven",
          tested: true,
        },
      ],
    },
  ]);

  const ids =
    result.recipe.storage?.[0]?.reheatingMethods?.map(
      (method) => method.id,
    );

  assertEquals(ids, [
    "legacy-reheating:storage-1:0:1",
    "legacy-reheating:storage-1:0",
  ]);
});

Deno.test("Identificativi generati in modo deterministico", () => {
  const storage = [
    {
      type: "freezer",
      state: "cooked",
      reheatingMethods: [
        {
          tool: "pan",
          initialState: "frozen",
          tested: true,
        },
      ],
    },
  ];

  const first = normalizeWithStorage(storage);
  const second = normalizeWithStorage(storage);

  assertEquals(first.recipe.storage, second.recipe.storage);
  assertEquals(first.issues, second.issues);
});

Deno.test("Normalizzazione senza alterare i dati originali", () => {
  const storage = [
    {
      type: "freezer",
      state: "cooked",
      notes: "  Dividere in porzioni.  ",
      reheatingMethods: [
        {
          tool: "pan",
          initialState: "frozen",
          notes: "  Girare durante la cottura.  ",
        },
      ],
    },
  ];

  const original = JSON.stringify(storage);

  normalizeWithStorage(storage);

  assertEquals(JSON.stringify(storage), original);
});

Deno.test("Rimozione degli spazi superflui nei campi testuali", () => {
  const result = normalizeWithStorage([
    {
      id: " storage-1 ",
      type: "freezer",
      state: "cooked",
      notes: "  Dividere in porzioni.  ",
      thawing: {
        method: "  In frigorifero  ",
        notes: "   ",
      },
      reheatingMethods: [
        {
          id: " method-1 ",
          tool: "pan",
          initialState: "frozen",
          notes: "  Girare a metà cottura.  ",
          tested: true,
        },
      ],
    },
  ]);

  const entry = result.recipe.storage?.[0];
  const method = entry?.reheatingMethods?.[0];

  assertEquals(entry?.id, "storage-1");
  assertEquals(entry?.notes, "Dividere in porzioni.");
  assertEquals(entry?.thawing?.method, "In frigorifero");
  assertEquals(entry?.thawing?.notes, undefined);
  assertEquals(method?.id, "method-1");
  assertEquals(method?.notes, "Girare a metà cottura.");
  assertEquals(result.issues, []);
});

Deno.test("Campo note non testuale senza perdita degli altri dati", () => {
  const result = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "raw",
      notes: 123,
      duration: {
        value: 2,
        unit: "months",
      },
    },
  ]);

  const entry = result.recipe.storage?.[0];

  assertEquals(entry?.notes, undefined);
  assertEquals(entry?.state, "raw");
  assertEquals(entry?.duration, {
    value: 2,
    unit: "months",
  });

  assertEquals(
    result.issues.some(
      (issue) =>
        issue.path === "storage[0].notes" &&
        issue.code === "invalid_optional_string",
    ),
    true,
  );
});

Deno.test("Normalizzazione ripetuta senza modifiche ulteriori", () => {
  const first = normalizeWithStorage([
    {
      type: "freezer",
      state: "cooked",
      reheatingMethods: [
        {
          tool: "pan",
          initialState: "frozen",
        },
      ],
    },
  ]);

  const second = normalizeRecipe(first.recipe);

  if (!second.ok) {
    throw new Error("La ricetta dovrebbe rimanere valida");
  }

  assertEquals(second.recipe, first.recipe);
  assertEquals(second.issues, []);
});

Deno.test("Conservazione integra dopo serializzazione JSON", () => {
  const first = normalizeWithStorage([
    {
      id: "storage-1",
      type: "freezer",
      state: "cooked",
      duration: {
        value: 2,
        unit: "months",
      },
      notes: "Congelare in porzioni separate.",
      thawing: {
        method: "In frigorifero",
        duration: {
          min: 8,
          max: 12,
          unit: "hours",
        },
      },
      reheatingMethods: [
        {
          id: "method-1",
          tool: "air-fryer",
          initialState: "frozen",
          duration: {
            min: 10,
            max: 12,
            unit: "minutes",
          },
          temperatureCelsius: 180,
          tested: true,
        },
      ],
    },
  ]);

  const serialized = JSON.stringify(first.recipe);
  const restored = JSON.parse(serialized);
  const second = normalizeRecipe(restored);

  if (!second.ok) {
    throw new Error("La ricetta dovrebbe rimanere valida");
  }

  assertEquals(second.recipe, first.recipe);
  assertEquals(second.issues, []);
});