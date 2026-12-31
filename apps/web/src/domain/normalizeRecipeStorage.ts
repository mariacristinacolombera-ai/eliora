import type {
  RecipeStorage,
  RecipeStorageDuration,
  RecipeTimeRange,
  RecipeThawing,
  RecipeReheatingMethod,
  RecipeReheatingTool,
} from "./Recipe";

import type { NormalizeRecipeIssue } from "./normalizeRecipe";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function addIssue(
  issues: NormalizeRecipeIssue[],
  path: string,
  code: string,
  message: string,
): void {
  issues.push({ path, code, message });
}

function nonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  return value.trim() || undefined;
}

function normalizeOptionalString(
  value: unknown,
  path: string,
  issues: NormalizeRecipeIssue[],
): string | undefined {
  if (value != null && typeof value !== "string") {
    addIssue(
      issues,
      path,
      "invalid_optional_string",
      "Invalid optional string omitted.",
    );
  }

  return nonEmptyString(value);
}

function isPositiveNumber(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
  );
}

function normalizeStorageDuration(
  value: unknown,
  path: string,
  issues: NormalizeRecipeIssue[],
): RecipeStorageDuration | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (
    !isRecord(value) ||
    !isPositiveNumber(value.value) ||
    (
      value.unit !== "hours" &&
      value.unit !== "days" &&
      value.unit !== "weeks" &&
      value.unit !== "months"
    )
  ) {
    addIssue(
      issues,
      path,
      "invalid_storage_duration",
      "Invalid storage duration omitted.",
    );

    return undefined;
  }

  return {
    value: value.value,
    unit: value.unit,
  };
}

function normalizeTimeRange(
  value: unknown,
  path: string,
  issues: NormalizeRecipeIssue[],
): RecipeTimeRange | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (
    !isRecord(value) ||
    !isPositiveNumber(value.min) ||
    (value.unit !== "minutes" && value.unit !== "hours")
  ) {
    addIssue(
      issues,
      path,
      "invalid_time_range",
      "Invalid time range omitted.",
    );

    return undefined;
  }

  if (
    value.max !== undefined &&
    (!isPositiveNumber(value.max) || value.max < value.min)
  ) {
    addIssue(
      issues,
      path,
      "invalid_time_range",
      "Invalid maximum duration; time range omitted.",
    );

    return undefined;
  }

  return {
    min: value.min,
    max: value.max,
    unit: value.unit,
  };
}

function normalizeThawing(
  value: unknown,
  path: string,
  issues: NormalizeRecipeIssue[],
): RecipeThawing | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!isRecord(value)) {
    addIssue(
      issues,
      path,
      "invalid_thawing",
      "Invalid thawing configuration omitted.",
    );

    return undefined;
  }

  const method = normalizeOptionalString(
    value.method,
    `${path}.method`,
    issues,
  );

  const duration = normalizeTimeRange(
    value.duration,
    `${path}.duration`,
    issues,
  );

  const notes = normalizeOptionalString(
    value.notes,
    `${path}.notes`,
    issues,
  );

  return method || duration || notes
    ? { method, duration, notes }
    : undefined;
}

function isReheatingTool(
  value: unknown,
): value is RecipeReheatingTool {
  return (
    value === "oven" ||
    value === "pan" ||
    value === "air-fryer" ||
    value === "microwave" ||
    value === "steam" ||
    value === "other"
  );
}

function normalizeOptionalPositiveNumber(
  value: unknown,
  path: string,
  issues: NormalizeRecipeIssue[],
): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!isPositiveNumber(value)) {
    addIssue(
      issues,
      path,
      "invalid_positive_number",
      "Invalid numeric value omitted.",
    );

    return undefined;
  }

  return value;
}

function normalizeReheatingMethod(
  value: unknown,
  id: string,
  path: string,
  issues: NormalizeRecipeIssue[],
): RecipeReheatingMethod | undefined {
  if (!isRecord(value)) {
    addIssue(
      issues,
      path,
      "invalid_reheating_method",
      "Reheating method must be an object.",
    );

    return undefined;
  }

  if (!isReheatingTool(value.tool)) {
    addIssue(
      issues,
      `${path}.tool`,
      "invalid_reheating_tool",
      "Reheating method omitted because its tool is invalid.",
    );

    return undefined;
  }

  const initialState =
    value.initialState === "frozen" ||
    value.initialState === "thawed"
      ? value.initialState
      : undefined;

  if (
    value.initialState !== undefined &&
    initialState === undefined
  ) {
    addIssue(
      issues,
      `${path}.initialState`,
      "invalid_initial_state",
      "Invalid initial state omitted.",
    );
  }

  const heatLevel =
    value.heatLevel === "low" ||
    value.heatLevel === "medium" ||
    value.heatLevel === "high"
      ? value.heatLevel
      : undefined;

  if (
    value.heatLevel !== undefined &&
    heatLevel === undefined
  ) {
    addIssue(
      issues,
      `${path}.heatLevel`,
      "invalid_heat_level",
      "Invalid heat level omitted.",
    );
  }

  if (
    value.tested !== undefined &&
    typeof value.tested !== "boolean"
  ) {
    addIssue(
      issues,
      `${path}.tested`,
      "invalid_tested_flag",
      "Invalid tested flag defaulted to false.",
    );
  }

  return {
    id,
    tool: value.tool,
    customTool: normalizeOptionalString(
      value.customTool,
      `${path}.customTool`,
      issues,
    ),
    initialState,
    duration: normalizeTimeRange(
      value.duration,
      `${path}.duration`,
      issues,
    ),
    temperatureCelsius: normalizeOptionalPositiveNumber(
      value.temperatureCelsius,
      `${path}.temperatureCelsius`,
      issues,
    ),
    powerWatts: normalizeOptionalPositiveNumber(
      value.powerWatts,
      `${path}.powerWatts`,
      issues,
    ),
    heatLevel,
    notes: normalizeOptionalString(
      value.notes,
      `${path}.notes`,
      issues,
    ),
    tested: value.tested === true,
  };
}

function createIdResolver(
  entries: unknown[],
  prefix: string,
  issues: NormalizeRecipeIssue[],
): (value: unknown, index: number, path: string) => string {
  const reservedIds = new Set<string>();
  const usedIds = new Set<string>();

  for (const entry of entries) {
    if (isRecord(entry)) {
      const id = nonEmptyString(entry.id);

      if (id) {
        reservedIds.add(id);
      }
    }
  }

  return (value, index, path) => {
    const originalId = nonEmptyString(value);

    if (originalId && !usedIds.has(originalId)) {
      usedIds.add(originalId);
      return originalId;
    }

    const baseId = `${prefix}:${index}`;
    let id = baseId;
    let suffix = 1;

    while (reservedIds.has(id) || usedIds.has(id)) {
      id = `${baseId}:${suffix}`;
      suffix += 1;
    }

    usedIds.add(id);

    addIssue(
      issues,
      path,
      originalId ? "duplicate_id" : "generated_runtime_id",
      originalId
        ? "Duplicate ID replaced with a deterministic runtime ID."
        : "Generated a deterministic runtime ID.",
    );

    return id;
  };
}

function normalizeReheatingMethods(
  value: unknown,
  storageId: string,
  isFreezer: boolean,
  path: string,
  issues: NormalizeRecipeIssue[],
): RecipeReheatingMethod[] | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    addIssue(
      issues,
      path,
      "invalid_array",
      "Reheating methods must be an array.",
    );

    return undefined;
  }

  const resolveId = createIdResolver(
    value,
    `legacy-reheating:${storageId}`,
    issues,
  );

  const methods: RecipeReheatingMethod[] = [];

  value.forEach((entry, index) => {
    const entryPath = `${path}[${index}]`;

    const id = resolveId(
      isRecord(entry) ? entry.id : undefined,
      index,
      `${entryPath}.id`,
    );

    const method = normalizeReheatingMethod(
      entry,
      id,
      entryPath,
      issues,
    );

    if (!method) {
      return;
    }

    if (isFreezer && !method.initialState) {
      addIssue(
        issues,
        `${entryPath}.initialState`,
        "missing_initial_state",
        "Freezer reheating method has no valid initial state.",
      );
    }

    methods.push(method);
  });

  return methods.length > 0 ? methods : undefined;
}

export function normalizeRecipeStorage(
  value: unknown,
  recipeId: string,
  issues: NormalizeRecipeIssue[],
): RecipeStorage[] | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    addIssue(
      issues,
      "storage",
      "invalid_array",
      "Recipe storage must be an array.",
    );

    return undefined;
  }

  const resolveId = createIdResolver(
    value,
    `legacy-storage:${recipeId}`,
    issues,
  );

  const storage: RecipeStorage[] = [];

  value.forEach((entry, index) => {
    const path = `storage[${index}]`;

    if (!isRecord(entry)) {
      addIssue(
        issues,
        path,
        "invalid_storage",
        "Storage entry must be an object.",
      );

      return;
    }

    if (
      entry.type !== "ambient" &&
      entry.type !== "fridge" &&
      entry.type !== "freezer"
    ) {
      addIssue(
        issues,
        `${path}.type`,
        "invalid_storage_type",
        "Storage entry omitted because its type is invalid.",
      );

      return;
    }

    const id = resolveId(
      entry.id,
      index,
      `${path}.id`,
    );

    const state =
      entry.state === "raw" ||
      entry.state === "cooked"
        ? entry.state
        : undefined;

    if (
      entry.state !== undefined &&
      state === undefined
    ) {
      addIssue(
        issues,
        `${path}.state`,
        "invalid_storage_state",
        "Invalid storage state omitted.",
      );
    }

    if (entry.type === "freezer" && !state) {
      addIssue(
        issues,
        `${path}.state`,
        "missing_storage_state",
        "Freezer storage has no valid raw or cooked state.",
      );
    }

    storage.push({
      id,
      type: entry.type,
      state,
      duration: normalizeStorageDuration(
        entry.duration,
        `${path}.duration`,
        issues,
      ),
      notes: normalizeOptionalString(
        entry.notes,
        `${path}.notes`,
        issues,
      ),
      thawing: normalizeThawing(
        entry.thawing,
        `${path}.thawing`,
        issues,
      ),
      reheatingMethods: normalizeReheatingMethods(
        entry.reheatingMethods,
        id,
        entry.type === "freezer",
        `${path}.reheatingMethods`,
        issues,
      ),
    });
  });

  return storage.length > 0 ? storage : undefined;
}