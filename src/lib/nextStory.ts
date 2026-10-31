import { LEVELS, type Exercise } from "../content/types";

function levelBandOf(level: Exercise["level"]): string {
  return level.charAt(0);
}

export function getNextStory(
  current: Exercise,
  stories: readonly Exercise[],
  completedIds: readonly string[],
): Exercise | undefined {
  const currentIndex = stories.findIndex((story) => story.id === current.id);
  const orderedStories =
    currentIndex < 0
      ? [...stories]
      : [
          ...stories.slice(currentIndex + 1),
          ...stories.slice(0, currentIndex),
        ];
  const completed = new Set(completedIds);
  const candidates = orderedStories.filter(
    (story) => story.id !== current.id && !completed.has(story.id),
  );
  const band = levelBandOf(current.level);

  return (
    candidates.find(
      (story) =>
        story.category === current.category &&
        levelBandOf(story.level) === band,
    ) ??
    candidates.find((story) => levelBandOf(story.level) === band) ??
    candidates[0]
  );
}

export function getHigherLevelStory(
  current: Exercise,
  stories: readonly Exercise[],
): Exercise | undefined {
  if (!current.topicId) {
    return undefined;
  }

  const currentLevel = LEVELS.indexOf(current.level);
  return stories
    .filter(
      (story) =>
        story.topicId === current.topicId &&
        LEVELS.indexOf(story.level) > currentLevel,
    )
    .sort(
      (first, second) =>
        LEVELS.indexOf(first.level) - LEVELS.indexOf(second.level),
    )[0];
}
