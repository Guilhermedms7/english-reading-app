import type { ParagraphSegment } from "../../content/types";
import type { BlankStatus, ExerciseBlank } from "../../hooks/useExercise";
import Blank from "./Blank";
import styles from "./ClozeText.module.css";

type ClozeTextProps = {
  paragraphs: ParagraphSegment[][];
  blanks: ExerciseBlank[];
  total: number;
  words: string[];
  answers: Record<string, string>;
  onAnswer: (blankId: string, word: string) => void;
  statusOf: (blankId: string) => BlankStatus;
};

export default function ClozeText({
  paragraphs,
  blanks,
  total,
  words,
  answers,
  onAnswer,
  statusOf,
}: ClozeTextProps) {
  const blankNumbers = new Map(
    blanks.map((blank, index) => [blank.id, index + 1]),
  );

  return (
    <article className={styles.article}>
      {paragraphs.map((paragraph, paragraphIndex) => (
        <p key={`paragraph-${paragraphIndex}`}>
          {paragraph.map((segment) =>
            segment.type === "text" ? (
              <span key={segment.id}>{segment.value}</span>
            ) : (
              <Blank
                key={segment.id}
                id={segment.id}
                number={blankNumbers.get(segment.id) ?? 0}
                total={total}
                value={answers[segment.id] ?? ""}
                words={words}
                status={statusOf(segment.id)}
                onChange={onAnswer}
              />
            ),
          )}
        </p>
      ))}
    </article>
  );
}
