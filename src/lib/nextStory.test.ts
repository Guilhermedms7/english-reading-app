import { describe, expect, it } from "vitest";
import type { CategoryId, Exercise, Level } from "../content/types";
import { getHigherLevelStory, getNextStory } from "./nextStory";

function story(
  id: string,
  level: Level,
  category: CategoryId,
  topicId?: string,
): Exercise {
  return {
    id,
    level,
    category,
    topicId,
    title: id,
    summary: "",
    instructions: "",
    paragraphs: [],
    distractors: [],
  };
}

describe("nextStory", () => {
  it("prioriza categoria e faixa, depois faixa e por fim qualquer história", () => {
    const current = story("current", "B1", "games");
    const sameBandOtherCategory = story("same-band", "B2", "series");
    const sameCategoryOtherBand = story("same-category", "C1", "games");
    const sameCategoryAndBand = story("same-category-band", "B2", "games");
    const stories = [
      current,
      sameBandOtherCategory,
      sameCategoryOtherBand,
      sameCategoryAndBand,
    ];

    expect(getNextStory(current, stories, [])).toBe(sameCategoryAndBand);
    expect(getNextStory(current, stories, ["same-category-band"])).toBe(
      sameBandOtherCategory,
    );
    expect(
      getNextStory(current, [current, sameCategoryOtherBand], []),
    ).toBe(sameCategoryOtherBand);
    expect(getNextStory(current, [current], [])).toBeUndefined();
  });

  it("encontra a versão de nível superior do mesmo tópico", () => {
    const current = story("topic-b1", "B1", "games", "topic");
    const later = story("topic-c1", "C1", "games", "topic");
    const unrelated = story("unrelated-c1", "C1", "games");

    expect(getHigherLevelStory(current, [current, unrelated, later])).toBe(later);
    expect(getHigherLevelStory(unrelated, [unrelated, later])).toBeUndefined();
  });
});
