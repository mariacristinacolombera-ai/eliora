import { RecipeSaveError } from "./recipePersistence";

export function getRecipeSaveErrorMessage(error: unknown): string {
  if (error instanceof RecipeSaveError) {
    switch (error.code) {
      case "unsafe_recipe_write":
        return "Eliora ha interrotto il salvataggio per evitare la perdita di alcune informazioni della ricetta.";

      case "recipe_write_conflict":
        return "La ricetta è stata modificata o non è più disponibile. Il salvataggio è stato interrotto per proteggere i dati.";

      case "recipe_write_unconfirmed":
        return "Non è stato possibile confermare il salvataggio. Verifica lo stato della ricetta prima di riprovare.";
    }
  }

  return "Non è stato possibile salvare la ricetta. Riprova tra poco.";
}
export function getRecipeDeleteErrorMessage(error: unknown): string {
  if (error instanceof RecipeSaveError) {
    switch (error.code) {
      case "recipe_write_conflict":
        return "La ricetta è cambiata o non è più disponibile. Verifica lo stato prima di riprovare.";
      case "recipe_write_unconfirmed":
        return "Non è stato possibile confermare l’eliminazione. Verifica lo stato prima di riprovare.";
      case "unsafe_recipe_write":
        return "Eliminazione interrotta per proteggere i dati della ricetta.";
    }
  }
  return "Non è stato possibile eliminare la ricetta.";
}
