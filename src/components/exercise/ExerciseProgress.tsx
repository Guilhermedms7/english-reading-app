import { ptBR } from "../../i18n/pt-BR";
import styles from "./ExerciseProgress.module.css";

type ExerciseProgressProps = {
  answered: number;
  correct: number;
  total: number;
  mode: "practice" | "test";
};

export default function ExerciseProgress({
  answered,
  correct,
  total,
  mode,
}: ExerciseProgressProps) {
  const progress = mode === "practice" ? correct : answered;

  return (
    <div className={styles.progress}>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={ptBR.exerciseProgress}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={progress}
      >
        <span style={{ width: `${total === 0 ? 0 : (progress / total) * 100}%` }} />
      </div>
      <span className={styles.label}>
        {mode === "practice"
          ? ptBR.practiceProgress(progress, total)
          : ptBR.testProgress(progress, total)}
      </span>
    </div>
  );
}
