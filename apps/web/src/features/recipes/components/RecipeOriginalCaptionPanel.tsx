import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import "./RecipeOriginalCaptionPanel.css";

type RecipeOriginalCaptionPanelProps = {
  open: boolean;
  caption: string;
  onClose: () => void;
};

export default function RecipeOriginalCaptionPanel({
  open,
  caption,
  onClose,
}: RecipeOriginalCaptionPanelProps) {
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

  return (
    <dialog
      ref={dialogRef}
      className="recipe-original-caption"
      id="recipe-original-caption-dialog"
      aria-labelledby="recipe-original-caption-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="recipe-original-caption__panel">
        <header className="recipe-original-caption__header">
          <h2 id="recipe-original-caption-title">
            Testo originale
          </h2>

          <button
            type="button"
            className="recipe-original-caption__close"
            aria-label="Chiudi testo originale"
            onClick={onClose}
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </header>

        <div className="recipe-original-caption__content">
          <p>{caption}</p>
        </div>

        <footer className="recipe-original-caption__footer">
          <button
            type="button"
            className="eliora-button--primary"
            onClick={onClose}
          >
            Torna alla ricetta
          </button>
        </footer>
      </div>
    </dialog>
  );
}