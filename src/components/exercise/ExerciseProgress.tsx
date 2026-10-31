import { ptBR } from "../../i18n/pt-BR";
import styles from "./ExerciseProgress.module.css";

type ExerciseProgressProps = {
  answered: number;
  total: number;
};

export default function ExerciseProgress({
  answered,
  total,
}: ExerciseProgressProps) {
  return (
    <div className={styles.progress}>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={ptBR.exerciseProgress}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answered}
      >
        <span
          style={{ width: `${total === 0 ? 0 : (answered / total) * 100}%` }}
        />
      </div>
      <span className={styles.label}>{ptBR.progressLabel(answered, total)}</span>
    </div>
  );
}
