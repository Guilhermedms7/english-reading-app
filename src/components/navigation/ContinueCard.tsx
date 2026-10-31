import { Link } from "react-router-dom";
import CategoryIcon from "./CategoryIcon";
import type { Exercise } from "../../content/types";
import { ptBR } from "../../i18n/pt-BR";
import LevelBadge from "./LevelBadge";
import styles from "./ContinueCard.module.css";

type ContinueCardProps = {
  story: Exercise;
  answered: number;
  total: number;
};

export default function ContinueCard({
  story,
  answered,
  total,
}: ContinueCardProps) {
  const progress = total === 0 ? 0 : (answered / total) * 100;

  return (
    <section className={styles.card} aria-label={ptBR.continueHeading}>
      <div className={styles.details}>
        <p>{ptBR.continueHeading}</p>
        <h2>
          <CategoryIcon category={story.category} />
          {story.title} <LevelBadge level={story.level} />
        </h2>
        <div className={styles.progressRow}>
          <div
            className={styles.track}
            role="progressbar"
            aria-label={ptBR.exerciseProgress}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={answered}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
          <span>{ptBR.progressLabel(answered, total)}</span>
        </div>
      </div>
      <Link className={styles.button} to={`/historia/${story.id}`}>
        {ptBR.continueStory}
      </Link>
    </section>
  );
}
