import type { NormalizeRecipeIssue } from "./normalizeRecipe";

export type RecipeIssueSeverity = "repair" | "incomplete" | "data_loss";

export function classifyRecipeIssue(code: string): RecipeIssueSeverity {
  switch (code) {
    case "generated_runtime_id":
    case "duplicate_id":
    case "duplicate_tag":
    case "duplicate_photo":
    case "self_parent_reference":
      return "repair";
    case "missing_prepared_at":
    case "missing_storage_state":
    case "missing_initial_state":
      return "incomplete";
    default:
      return "data_loss";
  }
}

export function recipeIssueSeverity(
  issues: readonly NormalizeRecipeIssue[],
): RecipeIssueSeverity | undefined {
  let severity: RecipeIssueSeverity | undefined;
  for (const { code } of issues) {
    const current = classifyRecipeIssue(code);
    if (current === "data_loss") return current;
    if (current === "incomplete" || !severity) severity = current;
  }
  return severity;
}
