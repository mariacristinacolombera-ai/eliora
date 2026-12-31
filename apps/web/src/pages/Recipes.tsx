import {
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useRecipePage } from "../lib/useRecipePage";
import { recipePhotoRequestKey, requestRecipePhotos } from "../lib/recipePage";
import { supabase } from "../lib/supabase";
import RecipeHeroCard from "../features/recipes/components/RecipeHeroCard";
import "./Recipes.css";
import RecipeSearch from "../features/recipes/components/RecipeSearch";
import RecipeCard from "../features/recipes/components/RecipeCard";
import type { Recipe } from "../domain/Recipe";
import { getLatestPreparation } from "../lib/recipePreparations";
import {
  createRecipePhotoSignedUrls,
  type RecipePhotoAuthContext,
} from "../lib/recipePhotosRepository";
import { importRecipeFromUrl } from "../lib/recipeImportRepository";
import { searchRecipes } from "../lib/recipeSearch";
import RecipeFiltersPanel from "../features/recipes/components/RecipeFiltersPanel";
import {
  sortRecipes,
  type RecipeSortOrder,
} from "../lib/recipeSorting";
import {
  createEmptyRecipeFilters,
  filterRecipes,
  getRecipeFilterOptions,
  countActiveRecipeFilters,
  type RecipeFilters,
} from "../lib/recipeFilters";

type RecipesProps = {
  recipes: Recipe[];
  onUpdate: (recipe: Recipe) => Promise<void>;
  photoAuthContext: RecipePhotoAuthContext;
};

export default function Recipes({
  recipes,
  onUpdate,
  photoAuthContext,
}: RecipesProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const page = useRecipePage(photoAuthContext);
  const createdRecipeId = location.state?.recipeSession?.userId === photoAuthContext.userId &&
    location.state?.recipeSession?.generation === photoAuthContext.generation
    ? location.state?.createdRecipeId ?? null
    : null;

const [recentlyCreatedId, setRecentlyCreatedId] =
  useState<string | null>(null);

const [showFeedbackLayer, setShowFeedbackLayer] =
  useState(Boolean(createdRecipeId));

const [showAddedMessage, setShowAddedMessage] =
  useState(false);

const [searchQuery, setSearchQuery] = useState("");
const [sortOrder, setSortOrder] =
  useState<RecipeSortOrder>("newest");
const [filters, setFilters] = useState<RecipeFilters>(
  createEmptyRecipeFilters,
);

const [showFilters, setShowFilters] = useState(false);
const [showImportForm, setShowImportForm] = useState(false);
const [importUrl, setImportUrl] = useState("");
const [isImporting, setIsImporting] = useState(false);
const [importError, setImportError] = useState<string>();
const [photoUrlsByPath, setPhotoUrlsByPath] = useState<
  Record<string, string>
>({});

async function handleImportRecipe() {
  const url = importUrl.trim();

  if (!url) {
    setImportError("Incolla il link della ricetta.");
    return;
  }

  if (!page.start()) return;
  setIsImporting(true);
  setImportError(undefined);

  try {
    const importDraft = await importRecipeFromUrl(url);

    if (!page.isCurrent()) return;
    navigate("/recipes/new", {
      state: { importDraft, recipeSession: photoAuthContext },
    });
  } catch (error) {
    console.error("Failed to import recipe", error);

    setImportError(
      "Non sono riuscita a leggere questa ricetta. Controlla il link e riprova.",
    );
  } finally {
    page.finish();
    setIsImporting(false);
  }
}

const filteredRecipes = useMemo(
  () =>
    sortRecipes(
      filterRecipes(
        searchRecipes(recipes, searchQuery),
        filters,
      ),
      sortOrder,
    ),
  [recipes, searchQuery, filters, sortOrder],
);

const filterOptions = useMemo(
  () => getRecipeFilterOptions(recipes),
  [recipes],
);

const activeFilterCount = countActiveRecipeFilters(filters);

const latestPreparation = getLatestPreparation(
  recipes.flatMap((recipe) => recipe.preparations ?? []),
);
const latestPreparedRecipe = latestPreparation
  ? recipes.find((recipe) =>
      (recipe.preparations ?? []).includes(latestPreparation),
    )
  : undefined;
const latestPreparationPhoto =
  latestPreparedRecipe && latestPreparation?.photoId
    ? (latestPreparedRecipe.photos ?? []).find(
        (photo) => photo.id === latestPreparation.photoId,
      )
    : undefined;

const recipeCoverPhotos = useMemo(
  () =>
    recipes.flatMap((recipe) => {
      if (!recipe.coverPhotoId) {
        return [];
      }

      const coverPhoto = (recipe.photos ?? []).find(
        (photo) => photo.id === recipe.coverPhotoId,
      );

      return coverPhoto
        ? [{ recipeId: recipe.id, photo: coverPhoto }]
        : [];
    }),
  [recipes],
);

const photoKey = recipePhotoRequestKey([
  ...recipeCoverPhotos.map(({ photo }) => photo.storagePath),
  ...(latestPreparationPhoto ? [latestPreparationPhoto.storagePath] : []),
]);

useEffect(() => {
  const storagePaths: string[] = JSON.parse(photoKey);

  setPhotoUrlsByPath((current) =>
    Object.fromEntries(
      storagePaths.flatMap((storagePath) => {
        const url = current[storagePath];
        return url ? [[storagePath, url]] : [];
      }),
    ),
  );

  if (storagePaths.length === 0) {
    return;
  }

  return requestRecipePhotos(
    photoAuthContext,
    () => createRecipePhotoSignedUrls(storagePaths, photoAuthContext, supabase),
    setPhotoUrlsByPath,
  );
}, [photoKey, photoAuthContext]);

  useEffect(() => {
  if (!createdRecipeId) {
    setRecentlyCreatedId(null);
    return;
  }

  const messageInTimer = setTimeout(() => {
  setShowAddedMessage(true);
}, 180);

const messageOutTimer = setTimeout(() => {
  setShowAddedMessage(false);
}, 1750);

const layerOutTimer = setTimeout(() => {
  setShowFeedbackLayer(false);
}, 2300);

const highlightStartTimer = setTimeout(() => {
  setRecentlyCreatedId(createdRecipeId);
}, 2100);

const highlightEndTimer = setTimeout(() => {
  setRecentlyCreatedId(null);
}, 3900);

const highlightTimer = setTimeout(() => {
  setRecentlyCreatedId(null);
}, 4200);

const cleanNavigationTimer = setTimeout(() => {
  if (!page.isCurrent() || page.isBusy()) return;
  navigate(location.pathname, {
    replace: true,
    state: null,
  });
}, 3100);

  return () => {
    clearTimeout(messageInTimer);
    clearTimeout(messageOutTimer);
    clearTimeout(layerOutTimer);
    clearTimeout(highlightTimer);
    clearTimeout(cleanNavigationTimer);
    clearTimeout(highlightStartTimer);
    clearTimeout(highlightEndTimer);
  };
}, [page, createdRecipeId, location.pathname, navigate]);
  

  return (
  <>
    <div
      className={`recipes-page__feedback-layer ${
        showFeedbackLayer
          ? "recipes-page__feedback-layer--visible"
          : ""
      }`}
    >
      <div
        className={`recipes-page__toast ${
          showAddedMessage
            ? "recipes-page__toast--visible"
            : ""
        }`}
        role="status"
        aria-live="polite"
      >
        Ricetta aggiunta alle tue ricette
      </div>
    </div>

    <main className="recipes-page surface-paper">
      <header className="recipes-page__header">
         
        <button
          type="button"
          className="recipes-page__back"
          onClick={() => navigate("/")}
          >
          ← Eliora
        </button>

        <h1 className="recipes-page__title">Ricette</h1>

        <p className="recipes-page__intro">
          Sapori, prove e ricordi da ritrovare.
        </p>
      </header>

     {latestPreparedRecipe && latestPreparation && (
  <RecipeHeroCard
    id={latestPreparedRecipe.id}
    recipe={latestPreparedRecipe}
    preparation={latestPreparation}
    page={page}
    title={latestPreparedRecipe.title}
    preparedAt={
      new Date(
        latestPreparation.preparedAt,
      )
    }
    memory={
      latestPreparation.memory
    }
    hasPreparationPhoto={Boolean(latestPreparationPhoto)}
    preparationImageUrl={
  latestPreparationPhoto
    ? photoUrlsByPath[latestPreparationPhoto.storagePath]
    : undefined
}
    onRemember={onUpdate}
  />
)}

      <h2 className="recipes-page__section-title">
        Le tue ricette
      </h2>

      <RecipeSearch
  value={searchQuery}
  onChange={setSearchQuery}
/>

<div className="recipes-page__toolbar">
  <button
  type="button"
  className="recipes-page__filter-toggle"
  aria-haspopup="dialog"
  aria-expanded={showFilters}
  onClick={() => setShowFilters(true)}
>
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 7h16M4 17h16" />
    <circle cx="9" cy="7" r="2" fill="#faf6ed" />
    <circle cx="15" cy="17" r="2" fill="#faf6ed" />
  </svg>

  Filtri

  {activeFilterCount > 0 && (
    <span className="recipes-page__filter-count">
      {activeFilterCount}
    </span>
  )}
</button>
  <div className="recipes-page__sort">
    <svg
      className="recipes-page__sort-icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 6h16M4 12h11M4 18h6" />
    </svg>

    <select
      id="recipe-sort"
      className="recipes-page__sort-select"
      aria-label="Ordina le ricette per"
      value={sortOrder}
      onChange={(event) =>
        setSortOrder(event.target.value as RecipeSortOrder)
      }
    >
      <option value="newest">Ultime aggiunte</option>
      <option value="oldest">Prime aggiunte</option>
      <option value="last-prepared">Ultime preparate</option>
      <option value="title-asc">Titolo A–Z</option>
      <option value="title-desc">Titolo Z–A</option>
    </select>

    <svg
      className="recipes-page__sort-chevron"
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </div>
</div>

<RecipeFiltersPanel
  open={showFilters}
  filters={filters}
  categories={filterOptions.categories}
  tags={filterOptions.tags}
  resultCount={filteredRecipes.length}
  onChange={setFilters}
  onClose={() => setShowFilters(false)}
/>

      <div className="recipes-page__actions">
  <button
    type="button"
    className="recipes-page__new-button eliora-button--primary"
    onClick={() => navigate("/recipes/new")}
  >
    + Nuova ricetta
  </button>

  <button
    type="button"
    className="recipes-page__import-toggle"
    disabled={isImporting}
    onClick={() => {
      setShowImportForm((current) => !current);
      setImportError(undefined);
    }}
    aria-expanded={showImportForm}
  >
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {showImportForm ? (
        <path d="m6 6 12 12M18 6 6 18" />
      ) : (
        <>
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </>
      )}
    </svg>

    {showImportForm ? "Chiudi importazione" : "Importa da link"}
  </button>
</div>

    {showImportForm && (
  <div className="recipes-page__import-panel">
    <p className="recipes-page__import-title">
      Hai trovato una ricetta che vuoi conservare?
    </p>

    <p className="recipes-page__import-text">
      Incolla il link: Eliora proverà a prepararla per te.
    </p>

    <div className="recipes-page__import-controls">
      <input
        className="recipes-page__import-input"
        type="url"
        value={importUrl}
        onChange={(event) => setImportUrl(event.target.value)}
        placeholder="https://..."
        disabled={isImporting}
      />

      <button
        type="button"
        className="eliora-button--primary recipes-page__import-button"
        onClick={handleImportRecipe}
        disabled={isImporting || !importUrl.trim()}
      >
        {isImporting ? "Importazione..." : "Importa"}
      </button>
    </div>

    {importError && (
      <p className="recipes-page__import-error">
        {importError}
      </p>
    )}
  </div>
)}


        {recipes.length === 0 ? (
  <div className="recipes-page__empty-state">
    <p className="recipes-page__empty-title">
      Il tuo ricettario è ancora vuoto.
    </p>

    <p className="recipes-page__empty-text">
      Comincia dalla prima ricetta che vuoi ritrovare.
    </p>
  </div>
) : filteredRecipes.length === 0 ? (
  <p className="recipes-page__empty-search">
    Nessuna ricetta trovata.
  </p>
) : null}

      <section className="recipes-page__list">
        {filteredRecipes.map((recipe) => (
  <RecipeCard
  key={recipe.id}
  recipe={recipe}
  recipes={recipes}
  isNew={recipe.id === recentlyCreatedId}
  coverImageUrl={
  photoUrlsByPath[
    recipeCoverPhotos.find(
      ({ recipeId }) => recipeId === recipe.id,
    )?.photo.storagePath ?? ""
  ]
}
/>
))}
      </section>
    </main>
    </>
  );
}
