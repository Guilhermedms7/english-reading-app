import type { Exercise } from "./types";
import { CATEGORY_CONFIG, LEVELS } from "./types";

const exerciseModules = import.meta.glob<Exercise>("./exercises/*.json", {
  eager: true,
  import: "default",
});

const categoryOrder = new Map(
  CATEGORY_CONFIG.map(({ id }, index) => [id, index]),
);
const levelOrder = new Map(LEVELS.map((level, index) => [level, index]));

export const exercises: Exercise[] = Object.values(exerciseModules).sort(
  (first, second) =>
    (levelOrder.get(first.level) ?? 0) - (levelOrder.get(second.level) ?? 0) ||
    (categoryOrder.get(first.category) ?? 0) -
      (categoryOrder.get(second.category) ?? 0) ||
    first.title.localeCompare(second.title),
);
