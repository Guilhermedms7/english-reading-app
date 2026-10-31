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
        : styles.empty;

  return (
    <>
      <span className={`${styles.blank} ${statusClass}`}>
        <span className={styles.number} aria-hidden="true">
          {number}
        </span>
        <select
          id={`blank-select-${id}`}
          className={styles.select}
          aria-label={ptBR.blankLabel(number, total)}
          aria-describedby={`blank-${id}-feedback`}
          aria-invalid={status === "wrong" ? true : undefined}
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
        {status !== "empty" && (
          <svg
            className={styles.statusIcon}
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
            {status === "correct" ? (
              <path d="m3 8 3.2 3.2L13 4.5" />
            ) : (
              <path d="m4 4 8 8m0-8-8 8" />
            )}
          </svg>
        )}
      </span>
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
