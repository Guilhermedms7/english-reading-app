import { Link } from "react-router-dom";
import { ptBR } from "../../i18n/pt-BR";
import styles from "./SuccessBanner.module.css";

type SuccessBannerProps = {
  nextStory?: { id: string; title: string };
  higherLevelStory?: { id: string; title: string };
  homeHref: string;
  score: string;
  onRestart: () => void;
};

export default function SuccessBanner({
  nextStory,
  higherLevelStory,
  homeHref,
  score,
  onRestart,
}: SuccessBannerProps) {
  return (
    <div className={styles.banner} role="status" aria-live="polite">
      <p>{ptBR.successMessage}</p>
      <p className={styles.score}>{score}</p>
      <div className={styles.actions}>
        {nextStory && (
          <Link to={`/historia/${nextStory.id}`}>
            {ptBR.nextStory}
          </Link>
        )}
        {higherLevelStory && (
          <Link to={`/historia/${higherLevelStory.id}`}>
            {ptBR.nextLevel(higherLevelStory.title)}
          </Link>
        )}
        <button type="button" onClick={onRestart}>
          {ptBR.restart}
        </button>
        <Link to={homeHref}>{ptBR.viewStories}</Link>
      </div>
      {!nextStory && <p className={styles.completedAll}>{ptBR.allStoriesCompleted}</p>}
    </div>
  );
}
