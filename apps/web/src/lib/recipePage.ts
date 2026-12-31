import {
  isRecipePhotoCacheContextCurrent,
  type RecipeAuthContext,
} from "./recipePhotoUrlCache";

// Each visit owns its callbacks, even when returning to the same URL.
export function createRecipePageScope(context: RecipeAuthContext) {
  let mounted = false;
  let busy = false;

  function isCurrent() {
    return mounted && isRecipePhotoCacheContextCurrent(context.userId, context.generation);
  }

  return {
    mount() {
      mounted = true;
      return () => { mounted = false; };
    },
    isCurrent,
    isBusy: () => busy,
    start() {
      if (busy || !isCurrent()) return false;
      busy = true;
      return true;
    },
    finish() { busy = false; },
  };
}

export function recipePhotoRequestKey(paths: string[]): string {
  return JSON.stringify([...new Set(paths)].sort());
}

// Defer dispatch until React has had a chance to clean up a superseded effect.
export function requestRecipePhotos(
  context: RecipeAuthContext,
  request: () => Promise<Record<string, string>>,
  publish: (urls: Record<string, string>) => void,
) {
  let active = true;
  const current = () => active && isRecipePhotoCacheContextCurrent(context.userId, context.generation);

  queueMicrotask(async () => {
    if (!current()) return;
    try {
      const urls = await request();
      if (current()) publish(urls);
    } catch (error) {
      if (current()) console.error("Failed to load recipe photos", error);
    }
  });
  return () => { active = false; };
}
