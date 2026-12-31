import { useLayoutEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import type { RecipeAuthContext } from "./recipePhotoUrlCache";
import { createRecipePageScope } from "./recipePage";

export function useRecipePage(context: RecipeAuthContext) {
  const { key } = useLocation();
  // Each navigation requires a new scope, even for the same URL.
// oxlint-disable-next-line react-hooks/exhaustive-deps
const page = useMemo(() => createRecipePageScope(context), [context, key]);

useLayoutEffect(() => page.mount(), [page]);
  return page;
}
