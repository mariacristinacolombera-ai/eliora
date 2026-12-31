import {
  assert,
  assertEquals,
  assertRejects,
  assertThrows,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import type { Recipe } from "../src/domain/Recipe.ts";
import {
  getCachedRecipePhotoUrl,
  getRecipePhotoCacheGeneration,
  setRecipePhotoCacheUser,
} from "../src/lib/recipePhotoUrlCache.ts";
import {
  createRecipePhotoSignedUrls,
  createRecipePhotoUploadTarget,
  uploadRecipePhoto,
} from "../src/lib/recipePhotosRepository.ts";
import {
  deleteRecipeFromSupabase,
  loadRecipesFromSupabase,
  mergeLoadedRecipes,
  saveRecipeToSupabase,
} from "../src/lib/recipesRepository.ts";
import {
  prepareRecipeDelete,
  readRecipeRow,
  RecipeSaveError,
} from "../src/lib/recipePersistence.ts";
import { getRecipeDeleteErrorMessage, getRecipeSaveErrorMessage } from "../src/lib/recipeSaveErrors.ts";
import { updateRecipeMemory } from "../src/lib/recipePreparations.ts";
import { createRecipePageScope, recipePhotoRequestKey, requestRecipePhotos } from "../src/lib/recipePage.ts";

const userId = "user-a";
const raw: Recipe = {
  id: "recipe-1", title: "Pane", category: "pane", tags: [], status: "tried",
  ingredients: [], steps: [], preparations: [{ id: "p", memory: "Originale" }],
};
const row = {
  id: raw.id, revision: 1, created_at: "2026-12-25T10:00:00Z",
  updated_at: null, data: raw,
};
const photo = { id: "photo", storagePath: "user-a/recipe-1/photo.webp" };
const file = new Blob(["photo"], { type: "image/webp" });
const auth = { data: { user: { id: userId } }, error: null };

function session() {
  setRecipePhotoCacheUser(null);
  setRecipePhotoCacheUser(userId);
  return { userId, generation: getRecipePhotoCacheGeneration() };
}

function read() {
  const result = readRecipeRow(row, userId);
  assert(result.ok);
  return result.recipe;
}

function deferred<T>() {
  const { promise, resolve } = Promise.withResolvers<T>();
  return { promise, resolve };
}

type Client = Parameters<typeof saveRecipeToSupabase>[2];

function mockClient(
  response: unknown = { data: { id: raw.id }, error: null },
  user = Promise.resolve(auth),
) {
  const calls: string[] = [];
  const matches: unknown[] = [];
  const dispatched = deferred<void>();
  const query = {
    update() { calls.push("update"); return query; },
    insert() { calls.push("insert"); return query; },
    delete() { calls.push("delete"); return query; },
    match(match: unknown) { matches.push(match); return query; },
    select(columns: string) { calls.push(columns); return query; },
    eq() { return query; },
    order() { return query.maybeSingle(); },
    maybeSingle() { dispatched.resolve(); return response; },
    upload() { calls.push("upload"); return query.maybeSingle(); },
    createSignedUrls(paths: string[]) {
      calls.push(...paths);
      return query.maybeSingle();
    },
  };
  const client = {
    auth: { getUser() { calls.push("auth"); return user; } },
    from(table: string) { calls.push(table); return query; },
    storage: { from(bucket: string) { calls.push(bucket); return query; } },
  } as unknown as Client;
  return { client, calls, matches, dispatched: dispatched.promise };
}

Deno.test("DELETE condizionata alla versione e confermata solo dall’ID richiesto", async () => {
  const context = session();
  const recipe = read();
  const { client, calls, matches } = mockClient();
  await deleteRecipeFromSupabase(recipe, context, client);
  assertEquals(calls, ["auth", "recipes", "delete", "id"]);
  assertEquals(matches, [{ id: raw.id, user_id: userId, created_at: row.created_at, revision: 1 }]);
  await assertRejects(() => deleteRecipeFromSupabase(raw, context, client), RecipeSaveError);
  assertEquals(matches.length, 1);
});

Deno.test("DELETE senza riga, con ID diverso o errore non conferma il successo", async () => {
  const context = session();
  for (const [response, code] of [
    [{ data: null, error: null }, "recipe_write_conflict"],
    [{ data: { id: "other" }, error: null }, "recipe_write_unconfirmed"],
    [{ data: null, error: new Error("offline") }, "recipe_write_unconfirmed"],
  ] as const) {
    const { client } = mockClient(response);
    const error = await assertRejects(() => deleteRecipeFromSupabase(read(), context, client), RecipeSaveError);
    assertEquals(error.code, code);
    assert(getRecipeDeleteErrorMessage(error).includes(
      code === "recipe_write_conflict" ? "cambiata" : "confermare",
    ));
  }
});

Deno.test("Due scritture concorrenti usano la stessa revisione e solo la confermata avanza", async () => {
  const context = session();
  const first = { ...read(), notes: "Prima" };
  const second = { ...read(), notes: "Seconda" };
  const pending = deferred<unknown>();
  const winner = mockClient(pending.promise);
  const loser = mockClient({ data: null, error: null });
  const saving = saveRecipeToSupabase(first, context, winner.client);
  await winner.dispatched;
  const conflict = await assertRejects(() => saveRecipeToSupabase(second, context, loser.client), RecipeSaveError);
  assertEquals(conflict.code, "recipe_write_conflict");
  assertEquals(winner.matches, loser.matches);
  pending.resolve({ data: { ...row, revision: 2, data: { ...raw, notes: "Prima" } }, error: null });
  await saving;
  assertEquals(prepareRecipeDelete(first, userId).revision, 2);
  assertEquals(prepareRecipeDelete(second, userId).revision, 1);
  assertEquals(second.notes, "Seconda");
});

Deno.test("Errori di persistenza distinti e bozza conservata", async () => {
  const context = session();
  const draft = { ...raw, notes: "Bozza" };
  for (const [error, code, message] of [
    [{ code: "23505" }, "recipe_write_conflict", "modificata"],
    [new Error("offline"), "recipe_write_unconfirmed", "confermare"],
  ] as const) {
    const { client } = mockClient({ data: null, error });
    const failure = await assertRejects(() => saveRecipeToSupabase(draft, context, client), RecipeSaveError);
    assertEquals(failure.code, code);
    assert(getRecipeSaveErrorMessage(failure).includes(message));
    assertEquals(draft.notes, "Bozza");
  }
  const { client, calls } = mockClient();
  const unsafe = await assertRejects(() => saveRecipeToSupabase({ ...draft, title: "" }, context, client), RecipeSaveError);
  assertEquals(unsafe.code, "unsafe_recipe_write");
  assert(getRecipeSaveErrorMessage(unsafe).includes("perdita"));
  assertEquals(calls, ["auth"]);
});

Deno.test("Logout, cambio account e nuovo login interrompono le operazioni in attesa di getUser", async () => {
  for (const next of [null, "user-b", userId]) {
    const context = session();
    const pending = deferred<typeof auth>();
    const { client, calls } = mockClient(undefined, pending.promise);
    const operations = [
      saveRecipeToSupabase(read(), context, client),
      deleteRecipeFromSupabase(read(), context, client),
      loadRecipesFromSupabase(context, client),
      createRecipePhotoUploadTarget(raw.id, context, client),
      uploadRecipePhoto({ photo, file, context, client }),
      createRecipePhotoSignedUrls([photo.storagePath], context, client),
    ];
    setRecipePhotoCacheUser(null);
    setRecipePhotoCacheUser(next);
    pending.resolve(auth);
    const results = await Promise.allSettled(operations);
    assert(results.every(result => result.status === "rejected"));
    assertEquals(calls, Array(operations.length).fill("auth"));
    await assertRejects(() => deleteRecipeFromSupabase(read(), context, client));
    assertEquals(calls.length, operations.length);
  }
});

Deno.test("Risposte tardive non pubblicano il caricamento o la nuova versione", async () => {
  const context = session();
  const recipe = read();
  const pending = deferred<unknown>();
  const save = mockClient(pending.promise);
  const load = mockClient(pending.promise);
  const writing = saveRecipeToSupabase(recipe, context, save.client);
  const loading = loadRecipesFromSupabase(context, load.client);
  await Promise.all([save.dispatched, load.dispatched]);
  session();
  pending.resolve({ data: { ...row, revision: 2 }, error: null });
  await assertRejects(() => writing, RecipeSaveError);
  await assertRejects(() => loading);
  assertEquals(prepareRecipeDelete(recipe, userId).revision, 1);
});

Deno.test("Upload e URL firmati tardivi sono scartati anche dopo il rientro dello stesso utente", async () => {
  const context = session();
  const pending = deferred<unknown>();
  const upload = mockClient(pending.promise);
  const urls = mockClient(pending.promise);
  const uploading = uploadRecipePhoto({ photo, file, context, client: upload.client });
  const signing = createRecipePhotoSignedUrls([photo.storagePath], context, urls.client);
  await Promise.all([upload.dispatched, urls.dispatched]);
  session();
  pending.resolve({ data: [{ path: photo.storagePath, signedUrl: "https://example.test/old" }], error: null });
  await Promise.all([assertRejects(() => uploading), assertRejects(() => signing)]);
  assertEquals(getCachedRecipePhotoUrl(userId, photo.storagePath), undefined);
  assertEquals(upload.calls, ["auth", "recipe-photos", "upload"]);
});

Deno.test("Foto altrui rifiutate e URL firmati riusati senza richieste duplicate", async () => {
  const context = session();
  const url = "https://example.test/photo";
  const { client, calls } = mockClient({ data: [{ path: photo.storagePath, signedUrl: url }], error: null });
  const other = { ...photo, storagePath: "user-b/recipe-1/photo.webp" };
  await assertRejects(() => uploadRecipePhoto({ photo: other, file, context, client }));
  await assertRejects(() => createRecipePhotoSignedUrls([other.storagePath], context, client));
  assertEquals(calls, ["auth", "auth"]);
  for (let i = 0; i < 2; i++) {
    const result = await createRecipePhotoSignedUrls([photo.storagePath, photo.storagePath], context, client);
    assertEquals(result[photo.storagePath], url);
  }
  assertEquals(calls.filter(call => call === photo.storagePath).length, 1);
  assertEquals(recipePhotoRequestKey(["b", "a", "a"]), recipePhotoRequestKey(["a", "b"]));
});

Deno.test("Una visita obsoleta non può avviare altre operazioni o navigare", () => {
  const context = session();
  const page = createRecipePageScope(context);
  const unmount = page.mount();
  assert(page.start());
  assert(!page.start());
  page.finish();
  assert(page.start());
  unmount();
  assert(!page.isCurrent());
  const next = createRecipePageScope(context);
  next.mount();
  assert(next.start());
  assert(!page.isCurrent());
  session();
  assert(!next.isCurrent());
  next.finish();
  assert(!next.start());
});

Deno.test("Il caricamento iniziale conserva le creazioni confermate durante l’attesa", () => {
  const saved = { ...read(), title: "Appena salvata" };
  const other = { ...read(), id: "other" };
  assertEquals(mergeLoadedRecipes([saved], [read(), other]), [saved, other]);
});

Deno.test("Bozze di ricordi obsolete, spostate o ambigue non modificano altre preparazioni", () => {
  const recipe = read();
  const preparation = recipe.preparations[0];
  const updated = updateRecipeMemory(recipe, recipe, preparation, "Nuovo");
  assertEquals(updated.preparations[0].memory, "Nuovo");
  assertEquals(preparation.memory, "Originale");
  assertEquals(prepareRecipeDelete(updated, userId).revision, 1);
  for (const value of ["Bozza", undefined]) {
    for (const current of [updated, read(), { ...read(), id: "another" }]) {
      const error = assertThrows(() => updateRecipeMemory(recipe, current, preparation, value), RecipeSaveError);
      assertEquals(error.code, "recipe_write_conflict");
    }
    const duplicate = { ...recipe, preparations: [preparation, { ...preparation }] };
    assertThrows(() => updateRecipeMemory(duplicate, duplicate, preparation, value), RecipeSaveError);
    assertThrows(() => updateRecipeMemory(recipe, recipe, { ...preparation }, value), RecipeSaveError);
  }
});

Deno.test("Gli effetti foto annullati prima dell’avvio non richiedono URL e quelli tardivi non pubblicano", async () => {
  const context = session();
  const response = deferred<Record<string, string>>();
  let requests = 0;
  let publications = 0;
  const request = () => {
    requests++;
    return response.promise;
  };
  const publish = () => { publications++; };
  requestRecipePhotos(context, request, publish)();
  const cancel = requestRecipePhotos(context, request, publish);
  await Promise.resolve();
  assertEquals(requests, 1);
  cancel();
  requestRecipePhotos(context, request, publish);
  await Promise.resolve();
  session();
  response.resolve({ [photo.storagePath]: "https://example.test/old" });
  await Promise.resolve();
  assertEquals(publications, 0);
});

Deno.test("Un batch di URL incompleto o duplicato non popola parzialmente la cache", async () => {
  const context = session();
  const paths = [photo.storagePath, "user-a/recipe-1/second.webp"];
  const first = { path: paths[0], signedUrl: "https://example.test/first" };
  for (const data of [
    [first],
    [first, first],
    [first, { path: paths[1], signedUrl: "" }],
    [first, { ...first, path: "user-b/recipe-1/other.webp" }],
  ]) {
    const { client } = mockClient({ data, error: null });
    await assertRejects(() => createRecipePhotoSignedUrls(paths, context, client));
    assertEquals(getCachedRecipePhotoUrl(userId, paths[0]), undefined);
  }
});

Deno.test("Un utente autenticato diverso dal contesto blocca le richieste anche quando la cache è attiva", async () => {
  const context = session();
  const { client, calls } = mockClient(undefined, Promise.resolve({
    data: { user: { id: "user-b" } }, error: null,
  }));
  await assertRejects(() => deleteRecipeFromSupabase(read(), context, client));
  await assertRejects(() => createRecipePhotoSignedUrls([photo.storagePath], context, client));
  assertEquals(calls, ["auth", "auth"]);
});

Deno.test("La conferma tardiva di una DELETE non autorizza la navigazione della nuova sessione", async () => {
  const context = session();
  const pending = deferred<unknown>();
  const { client, dispatched } = mockClient(pending.promise);
  const deleting = deleteRecipeFromSupabase(read(), context, client);
  await dispatched;
  session();
  pending.resolve({ data: { id: raw.id }, error: null });
  const failure = await assertRejects(() => deleting, RecipeSaveError);
  assertEquals(failure.code, "recipe_write_unconfirmed");
});
