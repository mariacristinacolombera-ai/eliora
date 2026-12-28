export const recipeCategories = [
  { id: "primo", label: "Primo", icon: "🍝" },
  { id: "secondo", label: "Secondo", icon: "🍽️" },
  { id: "contorno", label: "Contorno", icon: "🥕" },
  { id: "dolce", label: "Dolce", icon: "🍰" },
  { id: "colazione", label: "Colazione", icon: "☕" },
  { id: "merenda", label: "Merenda", icon: "🍪" },
  { id: "pane", label: "Pane e lievitati", icon: "🍞" },
];

export function getRecipeCategoryLabel(
  category: string,
): string {
  const normalizedCategory = category.trim().toLowerCase();

  return (
    recipeCategories.find(
      (item) => item.id === normalizedCategory,
    )?.label ?? category
  );
}