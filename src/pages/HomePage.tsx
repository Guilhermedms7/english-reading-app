import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import ContinueCard from "../components/navigation/ContinueCard";
import StoryCard from "../components/navigation/StoryCard";
import {
  availableCategories,
  getCategoryFromSlug,
  getCategoryIcon,
  getCategorySlug,
} from "../content/categories";
import { exercises } from "../content/exercises";
import type { CategoryId, Exercise } from "../content/types";
import { useProgress } from "../hooks/useProgress";
import { ptBR } from "../i18n/pt-BR";
import styles from "./HomePage.module.css";

type LevelBand = "A" | "B" | "C";
type CategoryFilter = CategoryId | "all";

function levelBandOf(level: Exercise["level"]): LevelBand {
  if (level.startsWith("A")) {
    return "A";
  }

  if (level.startsWith("B")) {
    return "B";
  }

  return "C";
}

function countBlanks(story: Exercise): number {
  return story.paragraphs.reduce(
    (count, paragraph) => count + [...paragraph.matchAll(/{{.*?}}/g)].length,
    0,
  );
}

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { answersByExercise, completedExerciseIds, lastExerciseId } =
    useProgress();
  const levelParam = searchParams.get("nivel");
  const selectedLevel: LevelBand | "all" =
    levelParam === "A" || levelParam === "B" || levelParam === "C"
      ? levelParam
      : "all";
  const categoryParam = searchParams.get("categoria");
  const parsedCategory = getCategoryFromSlug(categoryParam);
  const selectedCategory: CategoryFilter =
    parsedCategory && availableCategories.includes(parsedCategory)
      ? parsedCategory
      : "all";

  const visibleStories = useMemo(
    () =>
      exercises.filter(
        (story) =>
          (selectedLevel === "all" || levelBandOf(story.level) === selectedLevel) &&
          (selectedCategory === "all" || story.category === selectedCategory),
      ),
    [selectedCategory, selectedLevel],
  );
  const storyById = exercises.find(({ id }) => id === lastExerciseId);
  const continueStory =
    storyById && !completedExerciseIds.includes(storyById.id)
      ? storyById
      : undefined;

  function updateFilter(
    key: "nivel" | "categoria",
    value: LevelBand | CategoryFilter,
  ) {
    const updatedParams = new URLSearchParams(searchParams);
    if (value === "all") {
      updatedParams.delete(key);
    } else {
      if (key === "categoria") {
        const category = availableCategories.find((item) => item === value);
        if (!category) {
          throw new Error(`Categoria indisponível: ${value}`);
        }
        updatedParams.set(key, getCategorySlug(category));
      } else {
        updatedParams.set(key, value);
      }
    }

    setSearchParams(updatedParams);
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <h1 className={styles.visuallyHidden}>{ptBR.homeHeading}</h1>
      {continueStory && (
        <ContinueCard
          story={continueStory}
          answered={Object.keys(answersByExercise[continueStory.id] ?? {}).filter(
            (blankId) => Boolean(answersByExercise[continueStory.id]?.[blankId]),
          ).length}
          total={countBlanks(continueStory)}
        />
      )}
      <div className={styles.filters}>
        <span className={styles.filterLabel}>{ptBR.filtersLevel}</span>
        <div
          className={styles.filterOptions}
          role="group"
          aria-label={ptBR.filtersLevel}
        >
          <FilterButton
            active={selectedLevel === "all"}
            label={ptBR.allLevels}
            onClick={() => updateFilter("nivel", "all")}
          />
          {ptBR.levelBandOptions.map(({ id, label }) => (
            <FilterButton
              key={id}
              active={selectedLevel === id}
              label={label}
              onClick={() => updateFilter("nivel", id)}
            />
          ))}
        </div>
        <span className={styles.filterLabel}>{ptBR.filtersCategory}</span>
        <div
          className={styles.filterOptions}
          role="group"
          aria-label={ptBR.filtersCategory}
        >
          <FilterButton
            active={selectedCategory === "all"}
            label={ptBR.allCategories}
            onClick={() => updateFilter("categoria", "all")}
          />
          {availableCategories.map((category) => (
            <FilterButton
              key={category}
              active={selectedCategory === category}
              label={`${getCategoryIcon(category)} ${ptBR.categoryLabels[category]}`}
              onClick={() => updateFilter("categoria", category)}
            />
          ))}
        </div>
      </div>
      {visibleStories.length === 0 ? (
        <p className={styles.empty}>{ptBR.noStories}</p>
      ) : (
        <section className={styles.stories} aria-label={ptBR.homeHeading}>
          {visibleStories.map((story) => {
            const answers = answersByExercise[story.id] ?? {};
            const answered = Object.values(answers).filter(Boolean).length;
            const total = countBlanks(story);

            return (
              <StoryCard
                key={story.id}
                story={story}
                completed={completedExerciseIds.includes(story.id)}
                answered={answered}
                total={total}
              />
            );
          })}
        </section>
      )}
    </main>
  );
}

function FilterButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={active ? styles.activeFilter : styles.filterButton}
      type="button"
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
