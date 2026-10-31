import type { CategoryId, Exercise } from "../content/types";

export type LevelBand = "A" | "B" | "C";
export type CategoryFacet = CategoryId | "all";

type FacetCounts = {
  levels: Record<LevelBand | "all", number>;
  categories: Record<CategoryFacet, number>;
};

export function levelBandOf(level: Exercise["level"]): LevelBand {
  return level.startsWith("A") ? "A" : level.startsWith("B") ? "B" : "C";
}

export function getFacetCounts(
  stories: readonly Exercise[],
  selectedLevel: LevelBand | "all",
  selectedCategory: CategoryFacet,
): FacetCounts {
  const levels: FacetCounts["levels"] = { all: 0, A: 0, B: 0, C: 0 };
  const categories: FacetCounts["categories"] = {
    all: 0,
    games: 0,
    series: 0,
    anime: 0,
    movies: 0,
    "real-world": 0,
  };

  for (const story of stories) {
    const band = levelBandOf(story.level);
    if (selectedCategory === "all" || story.category === selectedCategory) {
      levels.all += 1;
      levels[band] += 1;
    }

    if (selectedLevel === "all" || band === selectedLevel) {
      categories.all += 1;
      categories[story.category] += 1;
    }
  }

  return { levels, categories };
}
