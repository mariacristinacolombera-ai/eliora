import { useEffect, useRef } from "react";
import type { RecipeFilters } from "../../../lib/recipeFilters";
import { createEmptyRecipeFilters } from "../../../lib/recipeFilters";
import "./RecipeFiltersPanel.css";

type RecipeFiltersPanelProps = {
  open: boolean;
  filters: RecipeFilters;
  categories: string[];
  tags: string[];
  resultCount: number;
  onChange: (filters: RecipeFilters) => void;
  onClose: () => void;
};

export default function RecipeFiltersPanel({
  open,
  filters,
  categories,
  tags,
  resultCount,
  onChange,
  onClose,
}: RecipeFiltersPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function toggleCategory(category: string) {
    onChange({
      ...filters,
      categories: filters.categories.includes(category)
        ? filters.categories.filter((item) => item !== category)
        : [...filters.categories, category],
    });
  }

  function toggleTag(tag: string) {
    onChange({
      ...filters,
      tags: filters.tags.includes(tag)
        ? filters.tags.filter((item) => item !== tag)
        : [...filters.tags, tag],
    });
  }

  return (
    <dialog
      ref={dialogRef}
      className="recipe-filters"
      aria-labelledby="recipe-filters-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="recipe-filters__panel">
        <header className="recipe-filters__header">
          <h2 id="recipe-filters-title">Filtra le ricette</h2>

          <button
            type="button"
            className="recipe-filters__close"
            aria-label="Chiudi filtri"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="recipe-filters__content">
          {categories.length > 0 && (
            <fieldset className="recipe-filters__section">
              <legend>Categoria</legend>

              <div className="recipe-filters__chips">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className="recipe-filters__chip"
                    aria-pressed={filters.categories.includes(category)}
                    onClick={() => toggleCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="recipe-filters__section">
            <legend>Stato</legend>

            <div className="recipe-filters__statuses">
              {(
                [
                  ["all", "Tutte le ricette"],
                  ["saved", "Da provare"],
                  ["tried", "Già preparate"],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className="recipe-filters__status"
                >
                  <input
                    type="radio"
                    name="recipe-filter-status"
                    checked={filters.status === value}
                    onChange={() =>
                      onChange({ ...filters, status: value })
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {tags.length > 0 && (
            <fieldset className="recipe-filters__section">
              <legend>Tag</legend>

              <div className="recipe-filters__chips">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="recipe-filters__chip"
                    aria-pressed={filters.tags.includes(tag)}
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <footer className="recipe-filters__footer">
          <button
            type="button"
            className="recipe-filters__reset"
            onClick={() => onChange(createEmptyRecipeFilters())}
          >
            Azzera filtri
          </button>

          <button
            type="button"
            className="recipe-filters__apply"
            onClick={onClose}
            aria-live="polite"
          >
            Mostra {resultCount}{" "}
            {resultCount === 1 ? "ricetta" : "ricette"}
          </button>
        </footer>
      </div>
    </dialog>
  );
}