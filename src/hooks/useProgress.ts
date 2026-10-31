import { useCallback, useEffect, useMemo, useState } from "react";
import {
  migrateExerciseId,
  migrateExerciseRecord,
} from "../content/exerciseIdMigrations";

const STORAGE_KEY = "english-reading-app:progress";
const LEGACY_STORAGE_KEY = "english-reading-app:completed-exercises";

export type ExerciseAnswers = Record<string, string>;

type ProgressState = {
  completedExerciseIds: string[];
  answersByExercise: Record<string, ExerciseAnswers>;
  lastExerciseId: string | null;
};

const emptyProgress: ProgressState = {
  completedExerciseIds: [],
  answersByExercise: {},
  lastExerciseId: null,
};

export function parseCompletedExerciseIds(
  storedValue: string | null,
): string[] {
  if (storedValue === null) {
    return [];
  }

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("O progresso salvo no navegador não é um JSON válido.");
    }

    throw error;
  }

  if (
    !Array.isArray(parsedValue) ||
    !parsedValue.every((value): value is string => typeof value === "string")
  ) {
    throw new Error("O progresso salvo no navegador tem um formato inválido.");
  }

  return [...new Set(parsedValue)];
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((entry) => typeof entry === "string")
  );
}

function isAnswersRecord(
  value: unknown,
): value is Record<string, ExerciseAnswers> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(isStringRecord)
  );
}

function readProgress(): ProgressState {
  if (typeof window === "undefined") {
    return emptyProgress;
  }

  const storedValue = window.localStorage.getItem(STORAGE_KEY);
  if (storedValue === null) {
    return {
      ...emptyProgress,
      completedExerciseIds: parseCompletedExerciseIds(
        window.localStorage.getItem(LEGACY_STORAGE_KEY),
      ).map(migrateExerciseId),
    };
  }

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("O progresso salvo no navegador não é um JSON válido.");
    }

    throw error;
  }

  if (
    typeof parsedValue !== "object" ||
    parsedValue === null ||
    !("completedExerciseIds" in parsedValue) ||
    !("answersByExercise" in parsedValue) ||
    !("lastExerciseId" in parsedValue) ||
    !Array.isArray(parsedValue.completedExerciseIds) ||
    !parsedValue.completedExerciseIds.every(
      (id: unknown) => typeof id === "string",
    ) ||
    !isAnswersRecord(parsedValue.answersByExercise) ||
    (parsedValue.lastExerciseId !== null &&
      typeof parsedValue.lastExerciseId !== "string")
  ) {
    throw new Error("O progresso salvo no navegador tem um formato inválido.");
  }

  return {
    completedExerciseIds: [
      ...new Set(parsedValue.completedExerciseIds.map(migrateExerciseId)),
    ],
    answersByExercise: migrateExerciseRecord(parsedValue.answersByExercise),
    lastExerciseId:
      parsedValue.lastExerciseId === null
        ? null
        : migrateExerciseId(parsedValue.lastExerciseId),
  };
}

export function useProgress() {
  const [progress, setProgress] = useState(readProgress);
  const completedIds = useMemo(
    () => new Set(progress.completedExerciseIds),
    [progress.completedExerciseIds],
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const markCompleted = useCallback((exerciseId: string) => {
    setProgress((current) => ({
      ...current,
      completedExerciseIds: current.completedExerciseIds.includes(exerciseId)
        ? current.completedExerciseIds
        : [...current.completedExerciseIds, exerciseId],
    }));
  }, []);

  const saveAnswers = useCallback(
    (exerciseId: string, answers: ExerciseAnswers) => {
      setProgress((current) => ({
        ...current,
        answersByExercise: {
          ...current.answersByExercise,
          [exerciseId]: answers,
        },
        lastExerciseId: exerciseId,
      }));
    },
    [],
  );

  const markStarted = useCallback((exerciseId: string) => {
    setProgress((current) =>
      current.lastExerciseId === exerciseId
        ? current
        : { ...current, lastExerciseId: exerciseId },
    );
  }, []);

  const resetExercise = useCallback((exerciseId: string) => {
    setProgress((current) => {
      const answersByExercise = { ...current.answersByExercise };
      delete answersByExercise[exerciseId];
      return {
        ...current,
        completedExerciseIds: current.completedExerciseIds.filter(
          (id) => id !== exerciseId,
        ),
        answersByExercise,
        lastExerciseId: exerciseId,
      };
    });
  }, []);

  const isCompleted = useCallback(
    (exerciseId: string) => completedIds.has(exerciseId),
    [completedIds],
  );

  return {
    completedExerciseIds: progress.completedExerciseIds,
    answersByExercise: progress.answersByExercise,
    lastExerciseId: progress.lastExerciseId,
    isCompleted,
    markCompleted,
    markStarted,
    saveAnswers,
    resetExercise,
  };
}
