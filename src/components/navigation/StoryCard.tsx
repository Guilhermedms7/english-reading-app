import { Link } from "react-router-dom";
import { getCategoryIcon } from "../../content/categories";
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
  const inProgress = !completed && answered > 0;
  const status = completed
    ? ptBR.completed
    : inProgress
      ? ptBR.progressLabel(answered, total)
      : ptBR.new;

  return (
    <Link
      className={styles.card}
      to={`/historia/${story.id}`}
      aria-label={`${story.title}, ${story.level}, ${status}`}
    >
      <div className={styles.category}>
        <span aria-hidden="true">
          {getCategoryIcon(story.category)}
        </span>
        {ptBR.categoryLabels[story.category]}
        <LevelBadge level={story.level} completed={completed} />
      </div>
      <h2>{story.title}</h2>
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
      {!inProgress && (
        <p className={completed ? styles.completed : styles.status}>{status}</p>
      )}
    </Link>
  );
}
