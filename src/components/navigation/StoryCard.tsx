import { Link } from "react-router-dom";
import { getCategoryConfig } from "../../content/categories";
import CategoryIcon from "./CategoryIcon";
import type { Exercise } from "../../content/types";
import { ptBR } from "../../i18n/pt-BR";
import LevelBadge from "./LevelBadge";
import styles from "./StoryCard.module.css";

type StoryCardProps = {
  story: Exercise;
  completed: boolean;
  answered: number;
  total: number;
};

export default function StoryCard({
  story,
  completed,
  answered,
  total,
}: StoryCardProps) {
  const category = getCategoryConfig(story.category);
  const inProgress = !completed && answered > 0;

  return (
    <Link
      className={styles.card}
      to={`/historia/${story.id}`}
      aria-label={`${story.title}, ${story.level}`}
    >
      <div className={styles.category}>
        <CategoryIcon category={story.category} />
        {category.label}
        <LevelBadge level={story.level} completed={completed} />
      </div>
      <h2>{story.title}</h2>
      {story.tag && <span className={styles.tag}>{story.tag}</span>}
      <p className={styles.summary}>{story.summary}</p>
      <p className={styles.meta}>
        <span>{ptBR.blankCount(total)}</span>
      </p>
      {inProgress && (
        <div className={styles.progress}>
          <span>
            <span style={{ width: `${(answered / total) * 100}%` }} />
          </span>
          <span>{ptBR.progressLabel(answered, total)}</span>
        </div>
      )}
      {completed && (
        <p className={styles.completed}>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m3 8 3.2 3.2L13 4.5" />
          </svg>
          {ptBR.completed}
        </p>
      )}
    </Link>
  );
}
