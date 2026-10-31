import { exercises } from "./exercises";
import { CATEGORY_CONFIG, type CategoryId } from "./types";

export const availableCategories: CategoryId[] = CATEGORY_CONFIG.filter(
  ({ id }) => exercises.some((exercise) => exercise.category === id),
).map(({ id }) => id);

export function getCategoryIcon(category: CategoryId): string {
  const config = CATEGORY_CONFIG.find(({ id }) => id === category);
  if (!config) {
    throw new Error(`Categoria sem configuração: ${category}`);
  }

  return config.icon;
}

export function getCategoryFromSlug(slug: string | null): CategoryId | undefined {
  return CATEGORY_CONFIG.find((category) => category.slug === slug)?.id;
}

export function getCategorySlug(category: CategoryId): string {
  const config = CATEGORY_CONFIG.find(({ id }) => id === category);
  if (!config) {
    throw new Error(`Categoria sem configuração: ${category}`);
  }

  return config.slug;
}
