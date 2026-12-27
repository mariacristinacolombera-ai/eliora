import {
  assertEquals,
  assertNotEquals,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  setRecipePhotoCacheUser,
  getCachedRecipePhotoUrl,
  cacheRecipePhotoUrl,
  invalidateRecipePhotoUrls,
  getRecipePhotoCacheGeneration,
  isRecipePhotoCacheContextCurrent,
} from "../src/lib/recipePhotoUrlCache.ts";

const USER_A = "user-a";
const USER_B = "user-b";
const PATH = "user-a/recipe-1/photo-1.webp";
const URL = "https://example.com/signed-photo";
const NOW = 1_000_000;
const TTL = 3600;

function resetCache() {
  setRecipePhotoCacheUser(null);
  setRecipePhotoCacheUser(USER_A);
}

Deno.test("returns a cached signed URL", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW),
    URL,
  );
});

Deno.test("returns undefined for an unknown photo", () => {
  resetCache();

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW),
    undefined,
  );
});

Deno.test("reuses URL before the safety margin", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);

  assertEquals(
    getCachedRecipePhotoUrl(
      USER_A,
      PATH,
      NOW + 55 * 60 * 1000 - 1,
    ),
    URL,
  );
});

Deno.test("expires URL after 55 minutes", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);

  assertEquals(
    getCachedRecipePhotoUrl(
      USER_A,
      PATH,
      NOW + 55 * 60 * 1000,
    ),
    undefined,
  );
});

Deno.test("uses a proportional margin for short TTLs", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, 60, NOW);

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW + 53_999),
    URL,
  );

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW + 54_000),
    undefined,
  );
});

Deno.test("does not expose URLs to another user", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);

  assertEquals(
    getCachedRecipePhotoUrl(USER_B, PATH, NOW),
    undefined,
  );
});

Deno.test("ignores cache writes from another user", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_B, PATH, URL, TTL, NOW);

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW),
    undefined,
  );
});

Deno.test("preserves cache for the same authenticated user", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);

  const generation = getRecipePhotoCacheGeneration();

  setRecipePhotoCacheUser(USER_A);

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW),
    URL,
  );

  assertEquals(
    getRecipePhotoCacheGeneration(),
    generation,
  );
});

Deno.test("clears cache on logout", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);

  setRecipePhotoCacheUser(null);
  setRecipePhotoCacheUser(USER_A);

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW),
    undefined,
  );
});

Deno.test("clears cache when switching accounts", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);

  setRecipePhotoCacheUser(USER_B);
  setRecipePhotoCacheUser(USER_A);

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW),
    undefined,
  );
});

Deno.test("invalidates only selected photo paths", () => {
  resetCache();

  const otherPath = "user-a/recipe-1/photo-2.webp";

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);
  cacheRecipePhotoUrl(USER_A, otherPath, URL, TTL, NOW);

  invalidateRecipePhotoUrls(USER_A, [PATH]);

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW),
    undefined,
  );

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, otherPath, NOW),
    URL,
  );
});

Deno.test("ignores invalidation from another user", () => {
  resetCache();

  cacheRecipePhotoUrl(USER_A, PATH, URL, TTL, NOW);

  invalidateRecipePhotoUrls(USER_B, [PATH]);

  assertEquals(
    getCachedRecipePhotoUrl(USER_A, PATH, NOW),
    URL,
  );
});

Deno.test("recognizes the current authentication context", () => {
  resetCache();

  const generation = getRecipePhotoCacheGeneration();

  assertEquals(
    isRecipePhotoCacheContextCurrent(USER_A, generation),
    true,
  );

  assertEquals(
    isRecipePhotoCacheContextCurrent(USER_B, generation),
    false,
  );
});

Deno.test("rejects stale context after account switch", () => {
  resetCache();

  const generation = getRecipePhotoCacheGeneration();

  setRecipePhotoCacheUser(USER_B);

  assertEquals(
    isRecipePhotoCacheContextCurrent(USER_A, generation),
    false,
  );
});

Deno.test("rejects stale context after logout and login with the same account", () => {
  resetCache();

  const generation = getRecipePhotoCacheGeneration();

  setRecipePhotoCacheUser(null);
  setRecipePhotoCacheUser(USER_A);

  assertNotEquals(
    getRecipePhotoCacheGeneration(),
    generation,
  );

  assertEquals(
    isRecipePhotoCacheContextCurrent(USER_A, generation),
    false,
  );
});