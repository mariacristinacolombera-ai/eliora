import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export default function RecipeScrollManager() {
  const { pathname } = useLocation();

  const previousPath = useRef<string | null>(null);
  const recipeListScroll = useRef(0);

  useLayoutEffect(() => {
    const from = previousPath.current;

    previousPath.current = pathname;

    if (from === pathname) {
      return;
    }

    if (from === "/recipes") {
      recipeListScroll.current = window.scrollY;
    }

    if (pathname === "/recipes") {
      window.scrollTo({
        top: from?.startsWith("/recipes/")
          ? recipeListScroll.current
          : 0,
        behavior: "instant",
      });

      return;
    }

    if (pathname.startsWith("/recipes/")) {
      window.scrollTo({
        top: 0,
        behavior: "instant",
      });
    }
  }, [pathname]);

  return null;
}