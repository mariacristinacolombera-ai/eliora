import type { Recipe } from "../domain/Recipe";
import { normalizeRecipe, type NormalizeRecipeIssue } from "../domain/normalizeRecipe";
import { classifyRecipeIssue, recipeIssueSeverity } from "../domain/recipeDiagnostics";
import { normalizeStoredRecipe } from "./normalizeStoredRecipe";

type Payload = Record<string, unknown>;

export type StoredRecipeRow = {
  id: string;
  data: unknown;
  created_at: string;
  updated_at: string | null;
  revision: number;
};

type Snapshot = {
  userId: string;
  id: string;
  createdAt: string;
  revision: number;
  original: string;
  baseline: string;
  protectedFields: readonly string[];
};

// Object spreads carry the read version through edits. JSON serialization ignores it.
const version = Symbol("recipeVersion");
type TrackedRecipe = Recipe & { [version]?: Snapshot };

export class RecipeSaveError extends Error {
  readonly code:
  | "unsafe_recipe_write"
  | "recipe_write_conflict"
  | "recipe_write_unconfirmed";

  constructor(code: RecipeSaveError["code"], message: string) {
    super(message);
    this.name = "RecipeSaveError";
    this.code = code;
  }
}

function unsafe(field: string): never {
  throw new RecipeSaveError("unsafe_recipe_write", `Unsafe recipe write: ${field}`);
}

function serialize(recipe: Recipe): string {
  const { createdAt: _createdAt, ...data } = recipe;
  return JSON.stringify(data);
}

export function readRecipeRow(row: StoredRecipeRow, userId: string) {
  const result = normalizeStoredRecipe(row.data, row.created_at);
  if (!result.ok) return result;

if (!Number.isSafeInteger(row.revision) || row.revision < 1) {
  return {
    ok: false as const,
    recipe: null,
    issues: [...result.issues, {
      path: "revision",
      code: "invalid_recipe_revision",
      message: "Invalid recipe revision.",
    }],
  };
}

if (result.recipe.id !== row.id) {
    return {
      ok: false as const,
      recipe: null,
      issues: [...result.issues, {
        path: "id",
        code: "recipe_identity_mismatch",
        message: "Recipe ID differs from the row ID.",
      }],
    };
  }
  const recipe: TrackedRecipe = result.recipe;
  const baseline = serialize(recipe);
  recipe[version] = Object.freeze({
    userId,
    id: row.id,
    createdAt: row.created_at,
    revision: row.revision,
    original: JSON.stringify(row.data),
    baseline,
    protectedFields: protectedFields(row.data as Payload, JSON.parse(baseline), recipe, result.issues),
  });
  return result;
}

function equal(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (!left || !right || typeof left !== "object" || typeof right !== "object") {
    return false;
  }
  if (Array.isArray(left) !== Array.isArray(right)) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every(key =>
    Object.hasOwn(right, key) && equal((left as Payload)[key], (right as Payload)[key])
  );
}

function hasUniqueIds(entries: { id: string }[] = []): boolean {
  return new Set(entries.map(entry => entry.id)).size === entries.length;
}

// The legacy normalizer can retain repeated IDs even without a diagnostic.
function ambiguousArrays(recipe: Recipe): string[] {
  const fields: string[] = [];
  if (!hasUniqueIds(recipe.ingredients)) fields.push("ingredients");
  if (!hasUniqueIds(recipe.steps)) fields.push("steps");
  if (!hasUniqueIds(recipe.preparations)) fields.push("preparations");
  if (!hasUniqueIds(recipe.storage) ||
    recipe.storage?.some(entry => !hasUniqueIds(entry.reheatingMethods))) {
    fields.push("storage");
  }
  return fields;
}

function rootField(issue: NormalizeRecipeIssue): string {
  return issue.path.split(/[.[]/, 1)[0];
}

const photoFields = ["photos", "coverPhotoId", "preparations"];

function protectedFields(
  original: Payload,
  baseline: Payload,
  recipe: Recipe,
  issues: NormalizeRecipeIssue[],
): readonly string[] {
  const fields = new Set(ambiguousArrays(recipe));
  for (const issue of issues) {
    const field = rootField(issue);
    // An unscoped diagnostic cannot be isolated from an edit.
    if (!Object.hasOwn(recipe, field)) fields.add("$");
    if (classifyRecipeIssue(issue.code) !== "incomplete") {
      fields.add(field);
    }
  }
  for (const field of Object.keys(recipe)) {
    // Missing legacy fields have no original value to lose. Empty timing is
    // emitted by the current form even when no duration was entered.
    if (Object.hasOwn(original, field) && !equal(original[field], baseline[field]) &&
      !(field === "timing" && equal(original.timing, {}) && !baseline.timing)) {
      fields.add(field);
    }
  }
  if (photoFields.some(field => fields.has(field))) {
    photoFields.forEach(field => fields.add(field));
  }
  return Object.freeze([...fields]);
}

export function prepareRecipeWrite(recipe: TrackedRecipe, userId: string) {
  const previous = recipe[version];
  if (previous && (previous.id !== recipe.id || previous.userId !== userId ||
  !Number.isSafeInteger(previous.revision) || previous.revision < 1 ||
  !previous.createdAt)) unsafe("version");
  if (!previous && recipe.createdAt !== undefined) unsafe("missing version");

  const candidate: Payload = JSON.parse(serialize(recipe));
  const result = normalizeRecipe(candidate);
  if (!result.ok || result.recipe.id !== recipe.id) unsafe("identity");
  const normalized: Payload = JSON.parse(serialize(result.recipe));
  const baseline: Payload = previous ? JSON.parse(previous.baseline) : {};
  // The form uses an empty timing object and omits empty photo lists.
  if (previous && !baseline.timing && equal(candidate.timing, {})) delete candidate.timing;
  if (previous && equal(baseline.photos, []) && !Object.hasOwn(candidate, "photos")) {
    candidate.photos = [];
  }
  const fields = new Set([...Object.keys(candidate), ...Object.keys(baseline)]);
  const ambiguous = ambiguousArrays(result.recipe);
  if (recipeIssueSeverity(result.issues) === "data_loss") unsafe("diagnostics");
  if (previous?.protectedFields.includes("$")) unsafe("diagnostics");

  // Keep opaque branches intact. Never zip an array with its normalized view.
  const data: Payload = previous ? JSON.parse(previous.original) : {};
  delete data.createdAt;
  for (const field of fields) {
    if (equal(candidate[field], baseline[field])) continue;
    if (ambiguous.includes(field) || previous?.protectedFields.includes(field)) unsafe(field);
    if (Object.hasOwn(candidate, field) && !equal(candidate[field], normalized[field]) &&
      !(field === "timing" && equal(candidate.timing, {}))) unsafe(field);
    if (Object.hasOwn(candidate, field)) data[field] = candidate[field];
    else delete data[field];
  }
  // Match the database-managed revision to prevent stale writes.
const match = previous && {
  user_id: userId,
  id: previous.id,
  created_at: previous.createdAt,
  revision: previous.revision,
};
  return { data, match };
}

export function prepareRecipeDelete(
  recipe: TrackedRecipe,
  userId: string,
) {
  const previous = recipe[version];

  if (
    !previous ||
    previous.id !== recipe.id ||
    previous.userId !== userId ||
    !Number.isSafeInteger(previous.revision) ||
    previous.revision < 1 ||
    !previous.createdAt
  ) {
    unsafe("delete version");
  }

  return {
    user_id: userId,
    id: previous.id,
    created_at: previous.createdAt,
    revision: previous.revision,
  };
}

export function confirmRecipeWrite(
  recipe: TrackedRecipe,
  userId: string,
  row: StoredRecipeRow | null,
  prepared = prepareRecipeWrite(recipe, userId),
) {
  const { data, match } = prepared;
  if (row === null && match) {
    throw new RecipeSaveError("recipe_write_conflict", "Recipe changed or no longer exists.");
  }
  if (!row) {
    throw new RecipeSaveError("recipe_write_unconfirmed", "Missing insert confirmation.");
  }
  const result = readRecipeRow(row, userId);
  if (
    !result.ok ||
    !result.recipe.createdAt ||
    result.recipe.id !== recipe.id ||
    row.revision !== (match?.revision ?? 0) + 1 ||
    (match && row.created_at !== match.created_at) ||
    !equal(row.data, data)
  ) {
    throw new RecipeSaveError(
      "recipe_write_unconfirmed",
      "Unable to confirm the saved recipe.",
    );
  }
  const saved: TrackedRecipe = result.recipe;
  recipe[version] = saved[version];
  return row.created_at;
}
