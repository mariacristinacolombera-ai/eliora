import type { Recipe, RecipePreparation } from "../../../domain/Recipe";
import type { createRecipePageScope } from "../../../lib/recipePage";
import { updateRecipeMemory } from "../../../lib/recipePreparations";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRecipeSaveErrorMessage } from "../../../lib/recipeSaveErrors";
import "./RecipeHeroCard.css";

type RecipeHeroCardProps = {
  id: string;
  title: string;
  preparedAt: Date;
  memory?: string;
hasPreparationPhoto: boolean;
preparationImageUrl?: string;
  recipe: Recipe;
  preparation: RecipePreparation;
  page: ReturnType<typeof createRecipePageScope>;
  onRemember: (recipe: Recipe) => Promise<void>;
};

export default function RecipeHeroCard({
  id,
  title,
  preparedAt,
  memory,
hasPreparationPhoto,
preparationImageUrl,
  recipe,
  preparation,
  page,
  onRemember,
}: RecipeHeroCardProps) {
  const [draft, setDraft] = useState<{ recipe: Recipe; preparation: RecipePreparation }>();
  const showRemember = Boolean(draft);
const [newMemory, setNewMemory] = useState(memory ?? "");
const [isSavingMemory, setIsSavingMemory] = useState(false);
const [memorySaveError, setMemorySaveError] = useState("");
const [failedImageUrl, setFailedImageUrl] = useState<string>();
  const displayedImageUrl =
    preparationImageUrl && preparationImageUrl !== failedImageUrl
      ? preparationImageUrl
      : undefined;
  const formattedDate = preparedAt.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const navigate = useNavigate();
    async function handleRemember() {
  const trimmedMemory = newMemory.trim();

  if (!draft || !trimmedMemory || isSavingMemory || !page.start()) {
    return;
  }

  setIsSavingMemory(true);
  setMemorySaveError("");

  try {
    const updated = updateRecipeMemory(draft.recipe, recipe, draft.preparation, trimmedMemory);
    await onRemember(updated);
    if (page.isCurrent()) setDraft(undefined);
  } catch (error) {
    setMemorySaveError(getRecipeSaveErrorMessage(error));
  } finally {
    page.finish();
    setIsSavingMemory(false);
  }
}

  return (
    <article
      className={`recipe-hero surface-paper-soft${
        hasPreparationPhoto ? " recipe-hero--with-photo" : ""
      }`}
    >
      <div className="recipe-hero__content">
      <p className="recipe-hero__eyebrow">L’ultima volta</p>

      <h2 className="recipe-hero__title">{title}</h2>

      <p className="recipe-hero__date">
        Preparata il {formattedDate}
      </p>

      {hasPreparationPhoto && (
  <figure className="recipe-hero__photo">
    {displayedImageUrl ? (
      <img
        src={displayedImageUrl}
        alt={`Foto dell’ultima preparazione di ${title}`}
        loading="eager"
        fetchPriority="high"
        onError={() => setFailedImageUrl(displayedImageUrl)}
      />
    ) : (
      <div
        className="recipe-hero__photo-placeholder"
        aria-hidden="true"
      />
    )}
  </figure>
)}

      {memory && (
  <p className="recipe-hero__memory">
    {memory}
  </p>
)}

      <div className="recipe-hero__actions">
        <button
         className="recipe-hero__button eliora-button--primary"
          type="button"
          disabled={isSavingMemory}
          onClick={() => navigate(`/recipes/${id}`)}
            >
           Apri
        </button>

        <button
  className="recipe-hero__button eliora-button--secondary"
  type="button"
  disabled={isSavingMemory}
onClick={() => {
  if (!showRemember) {
    setNewMemory(memory ?? "");
    setMemorySaveError("");
    setDraft({ recipe, preparation });
  }
}}
>
  Ricorda
</button>
      </div>
      {showRemember && (
  <div className="recipe-hero__remember">
    <textarea
      className="recipe-hero__remember-input"
      value={newMemory}
      disabled={isSavingMemory}
      onChange={(event) =>
        setNewMemory(event.target.value)
      }
      placeholder="Un momento, una reazione, qualcosa che vuoi ritrovare..."
    />

    {memorySaveError && (
      <p role="alert">
        {memorySaveError}
      </p>
    )}

    <div className="recipe-hero__remember-actions">
      <button
        type="button"
        className="eliora-button--secondary"
        disabled={isSavingMemory}
        onClick={() => {
          setMemorySaveError("");
          setDraft(undefined);
        }}
      >
        Annulla
      </button>

      <button
        type="button"
        className="eliora-button--primary"
        disabled={isSavingMemory || !newMemory.trim()}
        onClick={handleRemember}
      >
        {isSavingMemory ? "Salvataggio…" : "Custodisci"}
      </button>
    </div>
  </div>
)}
      </div>
    </article>
  );
}
