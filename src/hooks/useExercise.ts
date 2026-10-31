import { useMemo, useState } from "react";
import { parseParagraph } from "../content/parseParagraph";
import type { Exercise, ParagraphSegment } from "../content/types";
import type { ExerciseAnswers } from "./useProgress";

export type ExerciseBlank = {
  id: string;
  answer: string;
};

export type BlankStatus = "empty" | "correct" | "wrong";

type AnswersState = {
  exerciseId: string;
  values: ExerciseAnswers;
};

type ReviewState = {
  exerciseId: string;
  mode: ExerciseMode;
  answers: ExerciseAnswers | null;
};

export type ExerciseMode = "practice" | "test";

export function useExercise(
  exercise: Exercise,
  initialAnswers: ExerciseAnswers = {},
  mode: ExerciseMode = "practice",
) {
  const paragraphs = useMemo(
    () =>
      exercise.paragraphs.map((paragraph, index) =>
        parseParagraph(paragraph, index),
      ),
    [exercise.paragraphs],
  );

  const blanks = useMemo(
    () =>
      paragraphs
        .flat()
        .filter(
          (segment): segment is Extract<ParagraphSegment, { type: "blank" }> =>
            segment.type === "blank",
        )
        .map(({ id, answer }) => ({ id, answer })),
    [paragraphs],
  );

  const bank = useMemo(
    () =>
      [...new Set([...blanks.map((blank) => blank.answer), ...exercise.distractors])].sort(
        (first, second) => first.localeCompare(second),
      ),
    [blanks, exercise.distractors],
  );

  const [state, setState] = useState<AnswersState>({
    exerciseId: exercise.id,
    values: initialAnswers,
  });
  const [reviewState, setReviewState] = useState<ReviewState>({
    exerciseId: exercise.id,
    mode,
    answers: null,
  });
  const [errors, setErrors] = useState(0);
  const checked =
    reviewState.exerciseId === exercise.id &&
    reviewState.mode === mode &&
    reviewState.answers !== null;
  const answers = state.exerciseId === exercise.id ? state.values : {};
  const reviewedAnswers = checked ? reviewState.answers ?? {} : {};
  const usedWords = useMemo(
    () =>
      mode === "test"
        ? new Set(Object.values(answers).filter(Boolean))
        : new Set(
            blanks
              .filter((blank) => answers[blank.id] === blank.answer)
              .map((blank) => blank.answer),
          ),
    [answers, blanks, mode],
  );
  const correctCount = blanks.filter(
    (blank) => answers[blank.id] === blank.answer,
  ).length;
  const resultCorrectCount = checked
    ? blanks.filter(
        (blank) => reviewedAnswers[blank.id] === blank.answer,
      ).length
    : correctCount;
  const total = blanks.length;
  const answeredCount = blanks.filter((blank) => Boolean(answers[blank.id])).length;
  const hasUnreviewedChanges =
    checked &&
    blanks.some(
      (blank) => answers[blank.id] !== reviewedAnswers[blank.id],
    );
  const isComplete =
    total > 0 &&
    correctCount === total &&
    (mode === "practice" ||
      (checked && !hasUnreviewedChanges && resultCorrectCount === total));

  function setAnswer(blankId: string, word: string) {
    const blank = blanks.find((item) => item.id === blankId);
    if (mode === "practice" && word && blank?.answer !== word) {
      setErrors((current) => current + 1);
    }

    setState((current) => ({
      exerciseId: exercise.id,
      values: {
        ...(current.exerciseId === exercise.id ? current.values : {}),
        [blankId]: word,
      },
    }));
  }

  function statusOf(blankId: string): BlankStatus {
    const selected = answers[blankId];
    if (mode === "test") {
      if (!checked || reviewedAnswers[blankId] !== selected) {
        return "empty";
      }

      return blanks.find((blank) => blank.id === blankId)?.answer === selected
        ? "correct"
        : "wrong";
    }

    if (!selected) {
      return "empty";
    }

    return blanks.find((blank) => blank.id === blankId)?.answer === selected
      ? "correct"
      : "wrong";
  }

  function reset() {
    setState({ exerciseId: exercise.id, values: {} });
    setReviewState({ exerciseId: exercise.id, mode, answers: null });
    setErrors(0);
  }

  function checkAnswers(): boolean {
    if (answeredCount !== total) {
      return false;
    }

    setReviewState({ exerciseId: exercise.id, mode, answers: { ...answers } });
    return true;
  }

  return {
    blanks,
    bank,
    answers,
    setAnswer,
    statusOf,
    usedWords,
    correctCount,
    resultCorrectCount,
    answeredCount,
    total,
    errors,
    isComplete,
    checked,
    checkAnswers,
    reset,
  };
}
