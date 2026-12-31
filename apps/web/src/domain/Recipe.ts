export type Ingredient = {
  id: string;
  quantity: string;
  unit: string;
  name: string;
};

export type RecipeStep = {
  id: string;
  text: string;
};

export type RecipeTiming = {
  prepMinutes?: number;
  cookMinutes?: number;
  rest?: {
    value?: number;
    unit?: "minutes" | "hours";
    overnight?: boolean;
  };
};

export type RecipeYield = {
  quantity?: string;
  unit?: string;
};

export type RecipeStatus = "saved" | "tried";

export type RecipeSource = {
  name?: string;
  url?: string;
};

export type RecipePhoto = {
  id: string;
  storagePath: string;
};

export type RecipePreparation = {
  id: string;
  preparedAt?: string;
  outcome?: "liked" | "neutral" | "disliked";
  memory?: string;
  photoId?: string;
};

export type RecipeStorageType = "ambient" | "fridge" | "freezer";

export type RecipeStorageState = "raw" | "cooked";

export type RecipeStorageDuration = {
  value: number;
  unit: "hours" | "days" | "weeks" | "months";
};

export type RecipeTimeRange = {
  min: number;
  max?: number;
  unit: "minutes" | "hours";
};

export type RecipeThawing = {
  method?: string;
  duration?: RecipeTimeRange;
  notes?: string;
};

export type RecipeReheatingTool =
  | "oven"
  | "pan"
  | "air-fryer"
  | "microwave"
  | "steam"
  | "other";

export type RecipeReheatingMethod = {
  id: string;
  tool: RecipeReheatingTool;
  customTool?: string;
  initialState?: "frozen" | "thawed";
  duration?: RecipeTimeRange;
  temperatureCelsius?: number;
  powerWatts?: number;
  heatLevel?: "low" | "medium" | "high";
  notes?: string;
  tested: boolean;
};

export type RecipeStorage = {
  id: string;
  type: RecipeStorageType;
  state?: RecipeStorageState;
  duration?: RecipeStorageDuration;
  notes?: string;
  thawing?: RecipeThawing;
  reheatingMethods?: RecipeReheatingMethod[];
};

export type Recipe = {
  id: string;
  title: string;
  createdAt?: string;
  parentRecipeId?: string;
  category: string;
  tags: string[];
  isSpecial?: boolean;
  memory?: string;

  status: RecipeStatus;
  source?: RecipeSource;

  notes?: string;
  storage?: RecipeStorage[];

  servings?: string;
  yield?: RecipeYield;
  timing?: RecipeTiming;

  ingredients: Ingredient[];
  steps: RecipeStep[];

  photos?: RecipePhoto[];
  coverPhotoId?: string;
  preparations: RecipePreparation[];
};
