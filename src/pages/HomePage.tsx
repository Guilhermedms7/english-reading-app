import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import CategoryIcon from "../components/navigation/CategoryIcon";
import ContinueCard from "../components/navigation/ContinueCard";
import StoryCard from "../components/navigation/StoryCard";
import {
  availableCategories,
  getCategoryConfig,
  getCategoryFromSlug,
  getCategorySlug,
} from "../content/categories";
import { exercises } from "../content/exercises";
import type { CategoryId, Exercise } from "../content/types";
import { useProgress } from "../hooks/useProgress";
import { ptBR } from "../i18n/pt-BR";
import {
  getFacetCounts,
  levelBandOf,
  type CategoryFacet,
  type LevelBand,
} from "../lib/facetCounts";
import styles from "./HomePage.module.css";

type CategoryFilter = CategoryFacet;

function countBlanks(story: Exercise): number {
  return story.paragraphs.reduce(
    (count, paragraph) => count + [...paragraph.matchAll(/{{.*?}}/g)].length,
    0,
  );
}

function countAnswered(answers: Record<string, string> | undefined): number {
  return Object.values(answers ?? {}).filter(Boolean).length;
}

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    answersByExercise,
    completedExerciseIds,
    lastExerciseId,
    updatedAtByExercise,
  } = useProgress();
  const levelParam = searchParams.get("nivel");
  const selectedLevel: LevelBand | "all" =
    levelParam === "A" || levelParam === "B" || levelParam === "C"
      ? levelParam
      : "all";
  const parsedCategory = getCategoryFromSlug(searchParams.get("categoria"));
  const selectedCategory: CategoryFilter =
    parsedCategory && availableCategories.includes(parsedCategory)
      ? parsedCategory
      : "all";
  const query = searchParams.get("q") ?? "";
  const searchString = searchParams.toString();
  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
  const completedIds = useMemo(
    () => new Set(completedExerciseIds),
    [completedExerciseIds],
  );

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        "english-reading-app:last-home-search",
        searchString,
      );
    } catch (error) {
      console.warn("Não foi possível guardar os filtros atuais da home.", error);
    }
  }, [searchString]);

  const searchedStories = useMemo(
    () =>
      exercises.filter((story) => {
        if (!normalizedQuery) {
          return true;
        }

        return [story.title, story.summary, story.tag]
          .filter((value): value is string => Boolean(value))
          .some((value) =>
            value.toLocaleLowerCase("pt-BR").includes(normalizedQuery),
          );
      }),
    [normalizedQuery],
  );
  const visibleStories = searchedStories.filter(
    (story) =>
      (selectedLevel === "all" ||
        levelBandOf(story.level) === selectedLevel) &&
      (selectedCategory === "all" || story.category === selectedCategory),
  );
  const continueStory = exercises
    .filter(
      (story) =>
        !completedIds.has(story.id) &&
        countAnswered(answersByExercise[story.id]) > 0,
    )
    .sort((first, second) => {
      const firstUpdatedAt = updatedAtByExercise[first.id];
      const secondUpdatedAt = updatedAtByExercise[second.id];
      if (firstUpdatedAt !== undefined || secondUpdatedAt !== undefined) {
        return (
          (secondUpdatedAt ?? Number.NEGATIVE_INFINITY) -
            (firstUpdatedAt ?? Number.NEGATIVE_INFINITY) ||
          first.title.localeCompare(second.title)
        );
      }

      if (first.id === lastExerciseId) {
        return -1;
      }
      if (second.id === lastExerciseId) {
        return 1;
      }
      return first.title.localeCompare(second.title);
    })[0];

  function updateFilter(
    key: "nivel" | "categoria",
    value: LevelBand | CategoryFilter,
  ) {
    const updatedParams = new URLSearchParams(searchParams);
    if (value === "all") {
      updatedParams.delete(key);
    } else if (key === "categoria") {
      const category = availableCategories.find((item) => item === value);
      if (!category) {
        throw new Error(`Categoria indisponível: ${value}`);
      }
      updatedParams.set(key, getCategorySlug(category));
    } else {
      updatedParams.set(key, value);
    }

    setSearchParams(updatedParams);
  }

  function updateQuery(value: string) {
    const updatedParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      updatedParams.set("q", value);
    } else {
      updatedParams.delete("q");
    }
    setSearchParams(updatedParams, { replace: true });
  }

  function clearFilters() {
    setSearchParams(new URLSearchParams());
  }

  const levelOptions = [
    { id: "A", label: ptBR.levelBandOptions[0].label },
    { id: "B", label: ptBR.levelBandOptions[1].label },
    { id: "C", label: ptBR.levelBandOptions[2].label },
  ] as const;
  const facetCounts = getFacetCounts(
    searchedStories,
    selectedLevel,
    selectedCategory,
  );

  return (
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <h1 className={styles.visuallyHidden}>{ptBR.homeHeading}</h1>
      {continueStory && (
        <ContinueCard
          story={continueStory}
          answered={countAnswered(answersByExercise[continueStory.id])}
          total={countBlanks(continueStory)}
        />
      )}
      <div className={styles.filters}>
        <label className={styles.searchLabel} htmlFor="story-search">
          {ptBR.searchLabel}
        </label>
        <input
          id="story-search"
          className={styles.searchInput}
          type="search"
          value={query}
          placeholder={ptBR.searchPlaceholder}
          onChange={(event) => updateQuery(event.target.value)}
        />
        <span className={styles.filterLabel}>{ptBR.filtersLevel}</span>
        <div
          className={styles.filterOptions}
          role="group"
          aria-label={ptBR.filtersLevel}
        >
          <FilterButton
            active={selectedLevel === "all"}
            label={`${ptBR.allLevels} ${facetCounts.levels.all}`}
            onClick={() => updateFilter("nivel", "all")}
          />
          {levelOptions.map(({ id, label }) => (
            <FilterButton
              key={id}
              active={selectedLevel === id}
              label={`${label} ${facetCounts.levels[id]}`}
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
            label={`${ptBR.allCategories} ${facetCounts.categories.all}`}
            onClick={() => updateFilter("categoria", "all")}
          />
          {availableCategories.map((category) => (
            <FilterButton
              key={category}
              active={selectedCategory === category}
              label={`${getCategoryConfig(category).label} ${facetCounts.categories[category]}`}
              icon={category}
              onClick={() => updateFilter("categoria", category)}
            />
          ))}
        </div>
      </div>
      {visibleStories.length === 0 ? (
        <div className={styles.empty}>
          <p>{ptBR.noStories}</p>
          <button type="button" onClick={clearFilters}>
            {ptBR.clearFilters}
          </button>
        </div>
      ) : (
        <section className={styles.stories} aria-label={ptBR.homeHeading}>
          {visibleStories.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              completed={completedIds.has(story.id)}
              answered={countAnswered(answersByExercise[story.id])}
              total={countBlanks(story)}
            />
          ))}
        </section>
      )}
    </main>
  );
}

function FilterButton({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon?: CategoryId;
  onClick: () => void;
}) {
  return (
    <button
      className={active ? styles.activeFilter : styles.filterButton}
      type="button"
      aria-pressed={active}
      onClick={onClick}
    >
      {icon && <CategoryIcon category={icon} />}
      {label}
    </button>
  );
}
