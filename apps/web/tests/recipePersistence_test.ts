import type { Recipe } from "../src/domain/Recipe.ts";
import { classifyRecipeIssue, recipeIssueSeverity } from "../src/domain/recipeDiagnostics.ts";
import {
  confirmRecipeWrite,
  prepareRecipeDelete,
  prepareRecipeWrite,
  readRecipeRow,
  RecipeSaveError,
} from "../src/lib/recipePersistence.ts";
declare const Deno: {
  test(name: string, fn: () => void): void;
};

const userId = "user-a";
const created = "2026-12-25T16:32:00.000Z";
const row = {
  id: "recipe-1",
  user_id: userId,
  created_at: created,
  updated_at: created,
  revision: 1,
};
const valid: Recipe = {
  id: row.id,
  title: "Zuppa",
  category: "primo",
  status: "saved",
  tags: [],
  ingredients: [],
  steps: [],
  preparations: [],
};

function assert(condition: unknown): asserts condition {
  if (!condition) throw new Error("Verifica fallita");
}

function read(data: unknown): Recipe {
  const result = readRecipeRow({ ...row, data }, userId);
  assert(result.ok);
  return result.recipe;
}

function blocked(action: () => unknown, code = "unsafe_recipe_write") {
  try {
    action();
  } catch (error) {
    if (error instanceof RecipeSaveError && error.code === code) return;
    throw error;
  }
  throw new Error("Scrittura pericolosa consentita");
}

Deno.test("Gravità delle diagnostiche e precedenza indipendente dall'ordine", () => {
  for (const code of [
    "generated_runtime_id", "duplicate_id", "duplicate_tag", "duplicate_photo", "self_parent_reference",
  ]) assert(classifyRecipeIssue(code) === "repair");
  for (const code of ["missing_prepared_at", "missing_storage_state", "missing_initial_state"]) {
    assert(classifyRecipeIssue(code) === "incomplete");
  }
  for (const code of ["invalid_storage_duration", "future_code", "constructor", "__proto__"]) {
    assert(classifyRecipeIssue(code) === "data_loss");
  }
  const issue = (code: string) => ({ code, path: "storage", message: "" });
  const repair = issue("duplicate_id");
  const missing = issue("missing_initial_state");
  const loss = issue("future_code");
  assert(recipeIssueSeverity([]) === undefined);
  assert(recipeIssueSeverity([repair]) === "repair");
  assert(recipeIssueSeverity([missing, repair]) === "incomplete");
  assert(recipeIssueSeverity([repair, missing, loss]) === "data_loss");
  assert(recipeIssueSeverity([loss, missing, repair]) === "data_loss");
});

Deno.test("Inserimento e aggiornamento legacy senza conservazione, data autorevole della riga", () => {
  const recipe = { ...valid };
  const first = prepareRecipeWrite(recipe, userId);
  assert(!first.match);
  assert(confirmRecipeWrite(recipe, userId, { ...row, data: first.data }) === created);
  const second = prepareRecipeWrite({ ...recipe, title: "Minestra" }, userId);
  assert(second.match?.created_at === created);
  assert(!Object.hasOwn(second.data, "storage"));
  const legacy = read({ ...valid, createdAt: "2001-01-01" });
  assert(legacy.createdAt === created);
  const update = prepareRecipeWrite({ ...legacy, createdAt: "2002-01-01" }, userId);
  assert(!Object.hasOwn(update.data, "createdAt"));
  assert(update.match?.created_at === created);
  assert(!readRecipeRow({ ...row, data: { ...valid, id: "other" } }, userId).ok);
});

Deno.test("Conservazione valida e dati incompleti senza date o stati inventati", () => {
  const storage = [{
    id: "s", type: "freezer", duration: { value: 3, unit: "weeks" },
    reheatingMethods: [{ id: "m", tool: "oven", tested: false }],
  }];
  const raw = { ...valid, storage, preparations: [{ id: "p", memory: "Buona" }] };
  const recipe = read(raw);
  const { data } = prepareRecipeWrite({ ...recipe, notes: "Da rifare" }, userId);
  assert(JSON.stringify(data.storage) === JSON.stringify(storage));
  assert(JSON.stringify(data.preparations) === JSON.stringify(raw.preparations));
  const complete = { ...storage[0], state: "cooked" as const, type: "freezer" as const,
    duration: { value: 3, unit: "weeks" as const },
    reheatingMethods: [{ id: "m", tool: "oven" as const, tested: false, initialState: "frozen" as const }],
  };
  const edited = prepareRecipeWrite({ ...recipe, storage: [complete] }, userId);
  assert(JSON.stringify(edited.data.storage) === JSON.stringify([complete]));
});

Deno.test("Durata invalida e metodo futuro restano nel JSON durante una modifica indipendente", () => {
  const storage = [{
    id: "s", type: "fridge", duration: { value: -1, unit: "days" },
    reheatingMethods: [
      { id: "m", tool: "pan", tested: true },
      { id: "future", tool: "solar", notes: "Istruzioni originali" },
    ],
  }];
  const recipe = read({ ...valid, storage });
  assert(!recipe.storage?.[0].duration);
  assert(recipe.storage?.[0].reheatingMethods?.length === 1);
  const edited = { ...recipe, title: "Zuppa fredda" };
  const { data } = prepareRecipeWrite(edited, userId);
  assert(data.title === edited.title);
  assert(JSON.stringify(data.storage) === JSON.stringify(storage));
  confirmRecipeWrite(edited, userId, { ...row, data, revision: 2 });
  blocked(() => prepareRecipeWrite({ ...edited, storage: undefined }, userId));
  blocked(() => prepareRecipeWrite({ ...edited, storage: [{ id: "s", type: "ambient" }] }, userId));
});

Deno.test("Rami interamente omessi e proprietà future anche annidate", () => {
  const raw = {
    ...valid,
    storage: [{ type: "cellar", duration: "un mese" }],
    future: { flags: [1, null, false] },
    source: { name: "Quaderno", page: 17 },
    steps: [{ id: "one", text: "Mescola", timer: { seconds: 10 } }, { id: "two", text: "Servi" }],
  };
  const recipe = read(raw);
  assert(recipe.storage === undefined);
  const { data } = prepareRecipeWrite({ ...recipe, notes: "Familiare" }, userId);
  assert(JSON.stringify(data) === JSON.stringify({ ...raw, notes: "Familiare" }));
  blocked(() => prepareRecipeWrite({ ...recipe, source: undefined }, userId));
  blocked(() => prepareRecipeWrite({ ...recipe, steps: recipe.steps.slice(1) }, userId));
  blocked(() => prepareRecipeWrite({ ...recipe, steps: [...recipe.steps].reverse() }, userId));
});

Deno.test("Riordino ed eliminazione su array integri, anche con modifica in place", () => {
  const recipe = read({ ...valid, steps: [{ id: "a", text: "A" }, { id: "b", text: "B" }] });
  recipe.steps.reverse();
  const { data } = prepareRecipeWrite(recipe, userId);
  assert(JSON.stringify(data.steps) === JSON.stringify(recipe.steps));
  recipe.steps.pop();
  assert(JSON.stringify(prepareRecipeWrite(recipe, userId).data.steps) === '[{"id":"b","text":"B"}]');
});

Deno.test("Omissioni del form con foto scartate e tempi non interpretabili", () => {
  const raw = {
    ...valid,
    photos: [{ id: "p", url: "future.webp" }],
    timing: { rest: { value: 10, unit: "days" } },
    notes: "Da cancellare",
  };
  const recipe = read(raw);
  const edited = { ...recipe, photos: undefined, timing: {}, notes: undefined, title: "Nuova" };
  const { data } = prepareRecipeWrite(edited, userId);
  assert(JSON.stringify(data.photos) === JSON.stringify(raw.photos));
  assert(JSON.stringify(data.timing) === JSON.stringify(raw.timing));
  assert(!Object.hasOwn(data, "notes"));
  blocked(() => prepareRecipeWrite({ ...edited, timing: { prepMinutes: 5 } }, userId));
  blocked(() => prepareRecipeWrite({ ...edited, preparations: [{ id: "p" }] }, userId));
});

Deno.test("Riparazioni ambigue preservate, inclusi ID in collisione e foto con metadati differenti", () => {
  const raw = {
    ...valid,
    steps: [{ text: "A" }, { id: "legacy-step:recipe-1:0", text: "B" }],
    photos: [
      { id: "p", storagePath: "a.webp" },
      { id: "p", storagePath: "a.webp", caption: "Originale" },
    ],
    coverPhotoId: "p",
    tags: ["Cena", "cena"],
    parentRecipeId: valid.id,
    storage: [{ id: "s", type: "fridge" }, { id: "s", type: "ambient" }],
  };
  const recipe = read(raw);
  const { data } = prepareRecipeWrite({ ...recipe, title: "Nuova" }, userId);
  assert(JSON.stringify(data) === JSON.stringify({ ...raw, title: "Nuova" }));
  blocked(() => prepareRecipeWrite({ ...recipe, steps: [] }, userId));
  blocked(() => prepareRecipeWrite({ ...recipe, photos: [], coverPhotoId: undefined }, userId));
  blocked(() => prepareRecipeWrite({ ...recipe, storage: recipe.storage?.slice(1) }, userId));
});

Deno.test("Riferimenti foto e dati nuovi non validi impediscono la scrittura", () => {
  const recipe = read({ ...valid, photos: [{ id: "p", storagePath: "a.webp" }], coverPhotoId: "p" });
  blocked(() => prepareRecipeWrite({ ...recipe, photos: [] }, userId));
  blocked(() => prepareRecipeWrite({
    ...recipe, storage: [{ id: "s", type: "fridge", duration: { value: 0, unit: "days" } }],
  }, userId));
  blocked(() => prepareRecipeWrite({ ...recipe, id: "other" }, userId));
  blocked(() => prepareRecipeWrite(recipe, "user-b"));
  blocked(() => prepareRecipeWrite(JSON.parse(JSON.stringify(recipe)), userId));
});

Deno.test("Due scritture sulla stessa revisione e cancellazione concorrente", () => {
  const first = { ...read(valid), notes: "Prima" };
  const stale = { ...read(valid), notes: "Seconda" };

  const write = prepareRecipeWrite(first, userId);

  assert(write.match?.revision === 1);

  const remote = {
    ...row,
    data: write.data,
    revision: 2,
  };

  confirmRecipeWrite(first, userId, remote);

  const pending = prepareRecipeWrite(stale, userId);

  assert(pending.match?.user_id === userId);
  assert(pending.match?.id === row.id);
  assert(pending.match?.created_at === created);
  assert(pending.match?.revision === 1);

  assert(!Object.hasOwn(pending.match!, "data"));
  assert(!Object.hasOwn(pending.match!, "updated_at"));

  blocked(
    () => confirmRecipeWrite(stale, userId, null),
    "recipe_write_conflict",
  );

  assert(prepareRecipeWrite(stale, userId).match?.revision === 1);
  assert(prepareRecipeWrite(first, userId).match?.revision === 2);

  blocked(
    () => confirmRecipeWrite(first, userId, null),
    "recipe_write_conflict",
  );
});

Deno.test("Revisioni non valide impediscono il caricamento della ricetta", () => {
  for (const revision of [
    undefined,
    null,
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
    "1",
  ]) {
    const result = readRecipeRow(
      {
        ...row,
        data: valid,
        revision: revision as number,
      },
      userId,
    );

    assert(!result.ok);
    assert(result.issues.some(
      issue => issue.code === "invalid_recipe_revision",
    ));
  }
});

Deno.test("Revisioni valide vengono conservate nei filtri di aggiornamento", () => {
  for (const revision of [1, 2, 100, Number.MAX_SAFE_INTEGER]) {
    const result = readRecipeRow(
      { ...row, data: valid, revision },
      userId,
    );

    assert(result.ok);

    const write = prepareRecipeWrite(
      { ...result.recipe, title: "Nuovo titolo" },
      userId,
    );

    assert(write.match?.revision === revision);
    assert(!Object.hasOwn(write.data, "revision"));
  }
});

Deno.test("Una ricetta con updated_at nullo rimane modificabile", () => {
  const result = readRecipeRow(
    { ...row, data: valid, updated_at: null },
    userId,
  );

  assert(result.ok);

  const write = prepareRecipeWrite(
    { ...result.recipe, title: "Nuovo titolo" },
    userId,
  );

  assert(write.match?.revision === 1);
  assert(write.data.title === "Nuovo titolo");
});

Deno.test("Salvataggi consecutivi mantengono dati originali e revisione aggiornata", () => {
  const storage = [{
    id: "s",
    type: "fridge",
    duration: { value: -1, unit: "days" },
  }];

  const recipe = read({ ...valid, storage });

  const first = { ...recipe, title: "Minestra" };
  const firstWrite = prepareRecipeWrite(first, userId);

  confirmRecipeWrite(first, userId, {
    ...row,
    data: firstWrite.data,
    revision: 2,
  });

  const second = { ...first, notes: "Da rifare" };
  const secondWrite = prepareRecipeWrite(second, userId);

  assert(secondWrite.match?.revision === 2);
  assert(secondWrite.data.title === "Minestra");
  assert(secondWrite.data.notes === "Da rifare");
  assert(
    JSON.stringify(secondWrite.data.storage) ===
    JSON.stringify(storage),
  );
});

Deno.test("Una nuova ricetta rimane modificabile dopo il primo salvataggio", () => {
  const recipe: Recipe = { ...valid };
  const first = prepareRecipeWrite(recipe, userId);

  const createdAt = confirmRecipeWrite(recipe, userId, {
    ...row,
    data: first.data,
  });

  const saved = { ...recipe, createdAt };
  const second = prepareRecipeWrite(
    { ...saved, notes: "Prima modifica" },
    userId,
  );

  assert(second.match?.revision === 1);
  assert(second.data.notes === "Prima modifica");
});

Deno.test("Un timing vuoto non interferisce con i salvataggi successivi", () => {
  const recipe = read(valid);

  const first = {
    ...recipe,
    title: "Minestra",
    timing: {},
  };

  const firstWrite = prepareRecipeWrite(first, userId);

  confirmRecipeWrite(first, userId, {
    ...row,
    data: firstWrite.data,
    revision: 2,
  });

  const second = { ...first, notes: "Da rifare" };
  const secondWrite = prepareRecipeWrite(second, userId);

  assert(secondWrite.match?.revision === 2);
  assert(secondWrite.data.title === "Minestra");
  assert(secondWrite.data.notes === "Da rifare");
  assert(!Object.hasOwn(secondWrite.data, "timing"));
});

Deno.test("Una risposta con payload invalido rende il salvataggio non confermato", () => {
  const recipe = { ...read(valid), title: "Minestra" };

  blocked(
    () => confirmRecipeWrite(recipe, userId, {
      ...row,
      data: null,
      revision: 2,
    }),
    "recipe_write_unconfirmed",
  );

  assert(prepareRecipeWrite(recipe, userId).match?.revision === 1);
});

Deno.test("Una risposta con identificativo errato rende il salvataggio non confermato", () => {
  const recipe = { ...read(valid), title: "Minestra" };

  blocked(
    () => confirmRecipeWrite(recipe, userId, {
      ...row,
      id: "other",
      data: { ...valid, id: "other" },
      revision: 2,
    }),
    "recipe_write_unconfirmed",
  );

  assert(prepareRecipeWrite(recipe, userId).match?.revision === 1);
});

Deno.test("Una risposta con revisione invalida rende il salvataggio non confermato", () => {
  const recipe = { ...read(valid), title: "Minestra" };
  const write = prepareRecipeWrite(recipe, userId);

  blocked(
    () => confirmRecipeWrite(recipe, userId, {
      ...row,
      data: write.data,
      revision: 0,
    }),
    "recipe_write_unconfirmed",
  );

  assert(prepareRecipeWrite(recipe, userId).match?.revision === 1);
});

Deno.test("La cancellazione usa la revisione letta e rifiuta identità o versioni estranee", () => {
  const snapshot = read(valid);
  const stale = { ...snapshot };
  const write = prepareRecipeWrite(snapshot, userId);
  confirmRecipeWrite(snapshot, userId, { ...row, revision: 2, data: write.data });
  const match = prepareRecipeDelete(stale, userId);
  assert(match.user_id === userId && match.id === row.id && match.created_at === created);
  assert(match.revision === 1 && Object.keys(match).length === 4);
  assert(prepareRecipeDelete(snapshot, userId).revision === 2);
  blocked(() => prepareRecipeDelete(valid, userId));
  blocked(() => prepareRecipeDelete(stale, "user-b"));
  blocked(() => prepareRecipeDelete({ ...stale, id: "other" }, userId));
  blocked(() => prepareRecipeDelete(JSON.parse(JSON.stringify(stale)), userId));
});

Deno.test("Conferme incoerenti non avanzano la revisione né perdono dati opachi", () => {
  const recipe = { ...read({ ...valid, future: { flag: true } }), title: "Minestra" };
  const { data } = prepareRecipeWrite(recipe, userId);
  const expected = { ...row, data, revision: 2 };
  for (const response of [
    { ...expected, revision: 1 },
    { ...expected, revision: 3 },
    { ...expected, created_at: "2026-12-26T00:00:00Z" },
    { ...expected, data: { ...data, title: "Altro" } },
    { ...expected, data: { ...data, future: {} } },
  ]) {
    blocked(() => confirmRecipeWrite(recipe, userId, response), "recipe_write_unconfirmed");
    assert(prepareRecipeDelete(recipe, userId).revision === 1);
  }
  confirmRecipeWrite(recipe, userId, { ...expected, data: { future: data.future, ...data } });
  assert(prepareRecipeDelete(recipe, userId).revision === 2);
});

Deno.test("Inserimenti senza conferma valida restano senza versione", () => {
  const recipe = { ...valid };
  for (const response of [
    null,
    { ...row, data: valid, revision: 2 },
    { ...row, data: valid, created_at: "invalida" },
  ]) {
    blocked(() => confirmRecipeWrite(recipe, userId, response), "recipe_write_unconfirmed");
    blocked(() => prepareRecipeDelete(recipe, userId));
  }
});
