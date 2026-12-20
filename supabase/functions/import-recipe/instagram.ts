export type InstagramRecipeDraft = {
  title?: string;
  servings?: string;
  yield?: string;
  ingredients: string[];
  steps: string[];
  notes?: string;
  confidence?: "high" | "partial" | "low";
warnings?: string[];
originalCaption?: string;

  // Temporary diagnostics while developing the parser.
  ingredientHeadingIndex?: number;
  procedureHeadingIndex?: number;
};

function normalizeHeading(line: string): string {
  return line.replace(/^[^\p{L}\p{N}]+/u, "").trim();
}

function stripListMarker(line: string): string {
  return line.replace(/^(?:[-*•▪◦‣●–—]\s*)+/, "").trim();
}

function isEndOfProcedure(line: string): boolean {
  const normalized = normalizeHeading(line);

  return (
    /^#/.test(line) ||
    /^(?:note|consigli|seguimi|valori nutrizionali|informazioni nutrizionali|consigli nutrizionali)\b/i.test(normalized) ||
    /^\d+\s+consigli\b/i.test(normalized) ||
    /^come\s+(?:comporre|completare|bilanciare)\s+(?:un|il)\s+pasto\b/i.test(normalized)
  );
}

function findIngredientBlock(lines: string[]): {
  start: number;
  end: number;
} | undefined {
  const quantityPattern =
  /^\d+(?:[.,]\d+)?\s+\S+/i;

  const optionalQuantityPattern =
    /^(?:un|una|uno)\s+(?:pizzico|filo|manciata)\s+di\b/i;

    const groupHeadingPattern = /^[\p{L}][\p{L}\s]{1,40}:$/u;

const isIngredient = (line: string): boolean =>
  quantityPattern.test(line) ||
  optionalQuantityPattern.test(line);

  for (let i = 0; i < lines.length - 1; i++) {
  if (!isIngredient(lines[i]) || !isIngredient(lines[i + 1])) {
    continue;
  }

  const start =
    i > 0 && groupHeadingPattern.test(lines[i - 1])
      ? i - 1
      : i;

  let end = i + 2;

  while (end < lines.length) {
    if (isIngredient(lines[end])) {
      end++;
      continue;
    }

    if (
      groupHeadingPattern.test(lines[end]) &&
      end + 1 < lines.length &&
      isIngredient(lines[end + 1])
    ) {
      end++;
      continue;
    }

    break;
  }

  return { start, end };
}

  return undefined;
}

function extractServings(lines: string[]): string | undefined {
  const patterns = [
    /^(?:📌\s*)?ingredienti\s*[x×]\s*(\d+)\s*:?\s*$/i,
    /^(?:📌\s*)?(?:ingredienti|dosi)\s*\(?\s*per\s+(\d+)\s+(?:persone|porzioni)\s*\)?\s*:?\s*$/i,
    /^(?:📌\s*)?(?:porzioni|persone)\s*:\s*(\d+)\s*$/i,
  ];

  for (const line of lines) {
    for (const pattern of patterns) {
      const match = line.match(pattern);

      if (match && Number(match[1]) > 0) {
        return match[1];
      }
    }
  }

  return undefined;
}

export function parseInstagramRecipe(
  caption: string,
): InstagramRecipeDraft | undefined {
  const text = caption.trim();

  if (!text) return undefined;

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

    const servings = extractServings(lines);

  const ingredientHeadingIndex = lines.findIndex((line) =>
  /^ingredienti(?:\b|(?=x\s*\d))/i.test(normalizeHeading(line))
);

const procedureHeadingIndex = lines.findIndex((line) =>
  /^(?:procedimento|preparazione)\b/i.test(normalizeHeading(line))
);


const ingredientBlock = findIngredientBlock(lines);

const ingredientLines =
  ingredientHeadingIndex >= 0 &&
  procedureHeadingIndex > ingredientHeadingIndex
    ? lines.slice(ingredientHeadingIndex + 1, procedureHeadingIndex)
    : ingredientBlock
      ? lines.slice(ingredientBlock.start, ingredientBlock.end)
      : [];

const ingredients = ingredientLines
  .flatMap((line) => line.split(/\s*\u00B7\s*/))
  .map((ingredient) => stripListMarker(ingredient))
  .filter(
    (ingredient) =>
      ingredient.length > 0 &&
      !/^[\p{L}][\p{L}\s]{1,40}:$/u.test(ingredient)
  );

const steps: string[] = [];

const procedureStart =
  procedureHeadingIndex >= 0
    ? procedureHeadingIndex + 1
    : ingredientBlock
      ? ingredientBlock.end
      : -1;

const isPossibleIngredientLine = (line: string): boolean =>
  /^\d+(?:[.,]\d+)?\s+\S+/i.test(line) ||
  /\b(?:quanto basta|q\.?\s*b\.?)\b/i.test(line);

let safeProcedureStart = procedureStart;

if (ingredientBlock && procedureHeadingIndex < 0) {
  while (
    safeProcedureStart >= 0 &&
    safeProcedureStart < lines.length &&
    isPossibleIngredientLine(lines[safeProcedureStart])
  ) {
    safeProcedureStart++;
  }
}

if (safeProcedureStart >= 0) {
  for (const line of lines.slice(safeProcedureStart)) {
    
    if (isEndOfProcedure(line)) {
  break;
}

    steps.push(line);
  }
}

// Gli avvisi devono essere fuori dal blocco del procedimento.
const warnings: string[] = [];

if (ingredientBlock && procedureHeadingIndex < 0) {
  const remainingLines = lines.slice(ingredientBlock.end);

const notesStart = remainingLines.findIndex(isEndOfProcedure);

const linesToCheck =
  notesStart >= 0
    ? remainingLines.slice(0, notesStart)
    : remainingLines;

  const hasPossibleIngredient = linesToCheck.some((line) =>
    /^\d+(?:[.,]\d+)?\s+\S+/i.test(line) ||
    /\b(?:quanto basta|q\.?\s*b\.?)\b/i.test(line)
  );

  if (hasPossibleIngredient) {
    warnings.push(
      "Il blocco degli ingredienti potrebbe essere incompleto: controlla la didascalia originale.",
    );
  }
}

if (ingredients.length === 0) {
  warnings.push("Non sono stati riconosciuti ingredienti.");
}

if (steps.length === 0) {
  warnings.push("Non sono stati riconosciuti passaggi di preparazione.");
}

const confidence: "partial" | "low" =
  ingredients.length > 0 && steps.length > 0
    ? "partial"
    : "low";

return {
  title:
  ingredientHeadingIndex === 0 ||
  procedureHeadingIndex === 0
    ? undefined
       : lines[0],
  servings,
  ingredients,
  steps,
  originalCaption: text,
  confidence,
  warnings,
  ingredientHeadingIndex:
    ingredientHeadingIndex >= 0 ? ingredientHeadingIndex : undefined,
  procedureHeadingIndex:
    procedureHeadingIndex >= 0 ? procedureHeadingIndex : undefined,
};
}