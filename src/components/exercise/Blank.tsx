import { ptBR } from "../../i18n/pt-BR";
import type { BlankStatus } from "../../hooks/useExercise";
import styles from "./Blank.module.css";

type BlankProps = {
  id: string;
  number: number;
  total: number;
  value: string;
  words: string[];
  status: BlankStatus;
  onChange: (blankId: string, word: string) => void;
};

export default function Blank({
  id,
  number,
  total,
  value,
  words,
  status,
  onChange,
}: BlankProps) {
  const statusClass =
    status === "correct"
      ? styles.correct
      : status === "wrong"
        ? styles.wrong
        : "";

  return (
    <>
      <select
        className={`${styles.select} ${statusClass}`}
        aria-label={ptBR.blankLabel(number, total)}
        aria-describedby={`blank-${id}-feedback`}
        aria-invalid={status === "wrong"}
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
      >
        <option value="">{ptBR.blankPlaceholder}</option>
        {words.map((word) => (
          <option key={word} value={word}>
            {word}
          </option>
        ))}
      </select>
      <span
        className={styles.visuallyHidden}
        id={`blank-${id}-feedback`}
        aria-live="polite"
      >
        {ptBR.blankFeedback(status)}
      </span>
    </>
  );
}
