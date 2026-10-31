import { Link } from "react-router-dom";
import { ptBR } from "../../i18n/pt-BR";
import styles from "./SuccessBanner.module.css";

type SuccessBannerProps = {
  nextStory?: { id: string; title: string; isHigherLevel: boolean };
  onRestart: () => void;
};

export default function SuccessBanner({
  nextStory,
  onRestart,
}: SuccessBannerProps) {
  return (
    <div className={styles.banner} role="status" aria-live="polite">
      <p>{ptBR.successMessage}</p>
      <div className={styles.actions}>
        {nextStory && (
          <Link to={`/historia/${nextStory.id}`}>
            {nextStory.isHigherLevel
              ? ptBR.nextLevel(nextStory.title)
              : ptBR.nextStory}
          </Link>
        )}
        <button type="button" onClick={onRestart}>
          {ptBR.restart}
        </button>
        <Link to="/">{ptBR.viewStories}</Link>
      </div>
    </div>
  );
}
