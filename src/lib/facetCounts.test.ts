import { describe, expect, it } from "vitest";
import type { CategoryId, Exercise, Level } from "../content/types";
import { getFacetCounts } from "./facetCounts";

function story(id: string, level: Level, category: CategoryId): Exercise {
  return {
    id,
    level,
    category,
    title: id,
    summary: "",
    instructions: "",
    paragraphs: [],
    distractors: [],
  };
}

describe("getFacetCounts", () => {
  const stories = [
    story("games-a", "A2", "games"),
    story("games-b", "B1", "games"),
    story("series-b", "B2", "series"),
    story("series-c", "C1", "series"),
  ];

  it("counts each level option using the active category", () => {
    expect(getFacetCounts(stories, "B", "games").levels).toEqual({
      all: 2,
      A: 1,
      B: 1,
      C: 0,
    });
  });

  it("counts each category option using the active level", () => {
    expect(getFacetCounts(stories, "B", "games").categories).toEqual({
      all: 2,
      games: 1,
      series: 1,
      anime: 0,
      movies: 0,
      "real-world": 0,
    });
  });
});
