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
  const [checkState, setCheckState] = useState<{
    mode: ExerciseMode;
    checked: boolean;
  }>({ mode, checked: false });
  const checked = checkState.mode === mode && checkState.checked;
  const answers = state.exerciseId === exercise.id ? state.values : {};
  const usedWords = useMemo(
    () =>
      mode === "test" && !checked
        ? new Set<string>()
        : new Set(
            blanks
              .filter((blank) => answers[blank.id] === blank.answer)
              .map((blank) => blank.answer),
          ),
    [answers, blanks, checked, mode],
  );
  const correctCount = blanks.filter(
    (blank) => answers[blank.id] === blank.answer,
  ).length;
  const total = blanks.length;
  const answeredCount = blanks.filter((blank) => Boolean(answers[blank.id])).length;
  const isComplete =
    total > 0 && correctCount === total && (mode === "practice" || checked);

  function setAnswer(blankId: string, word: string) {
    setCheckState({ mode, checked: false });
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
    if (!selected) {
      return mode === "test" && checked ? "wrong" : "empty";
    }

    if (mode === "test" && !checked) {
      return "empty";
    }

    return blanks.find((blank) => blank.id === blankId)?.answer === selected
      ? "correct"
      : "wrong";
  }

  function reset() {
    setState({ exerciseId: exercise.id, values: {} });
    setCheckState({ mode, checked: false });
  }

  function checkAnswers() {
    setCheckState({ mode, checked: true });
  }

  return {
    blanks,
    bank,
    answers,
    setAnswer,
    statusOf,
    usedWords,
    correctCount,
    answeredCount,
    total,
    isComplete,
    checked,
    checkAnswers,
    reset,
  };
}
