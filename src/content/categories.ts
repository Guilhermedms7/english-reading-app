import type { CategoryId } from "./types";

type CategoryConfig = {
  id: CategoryId;
  slug: string;
  label: string;
  icon: string;
  color: string;
};

export const CATEGORY_CONFIG = [
  {
    id: "games",
    slug: "jogos",
    label: "Jogos",
    icon: "gamepad",
    color: "#9bc5a2",
  },
  {
    id: "series",
    slug: "series",
    label: "Séries",
    icon: "screen",
    color: "#a7bce0",
  },
  {
    id: "anime",
    slug: "animes",
    label: "Animes",
    icon: "spark",
    color: "#e1a8b2",
  },
  {
    id: "movies",
    slug: "filmes",
    label: "Filmes",
    icon: "film",
    color: "#d7b58b",
  },
  {
    id: "real-world",
    slug: "mundo-real",
    label: "Mundo real",
    icon: "globe",
    color: "#94c3ce",
  },
] as const satisfies readonly CategoryConfig[];

export const availableCategories = CATEGORY_CONFIG.map(({ id }) => id);

export function getCategoryConfig(category: CategoryId) {
  const config = CATEGORY_CONFIG.find(({ id }) => id === category);
  if (!config) {
    throw new Error(`Categoria sem configuração: ${category}`);
  }

  return config;
}

export function getCategoryIcon(category: CategoryId): string {
  return getCategoryConfig(category).icon;
}

export function getCategoryFromSlug(slug: string | null): CategoryId | undefined {
  return CATEGORY_CONFIG.find((category) => category.slug === slug)?.id;
}

export function getCategorySlug(category: CategoryId): string {
  return getCategoryConfig(category).slug;
}
