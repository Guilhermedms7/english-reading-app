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
  updatedAtByExercise: Record<string, number>;
  lastExerciseId: string | null;
};

const emptyProgress: ProgressState = {
  completedExerciseIds: [],
  answersByExercise: {},
  updatedAtByExercise: {},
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

function isTimestampRecord(value: unknown): value is Record<string, number> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(
      (entry) => typeof entry === "number" && Number.isFinite(entry),
    )
  );
}

function readProgress(): ProgressState {
  try {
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

    const parsedValue: unknown = JSON.parse(storedValue);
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
      ("updatedAtByExercise" in parsedValue &&
        parsedValue.updatedAtByExercise !== undefined &&
        !isTimestampRecord(parsedValue.updatedAtByExercise)) ||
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
      updatedAtByExercise:
        "updatedAtByExercise" in parsedValue &&
        isTimestampRecord(parsedValue.updatedAtByExercise)
        ? parsedValue.updatedAtByExercise
        : {},
      lastExerciseId:
        parsedValue.lastExerciseId === null
          ? null
          : migrateExerciseId(parsedValue.lastExerciseId),
    };
  } catch (error) {
    console.warn("O progresso local foi ignorado por estar inválido ou inacessível.", error);
    return emptyProgress;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(readProgress);
  const completedIds = useMemo(
    () => new Set(progress.completedExerciseIds),
    [progress.completedExerciseIds],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.warn("Não foi possível salvar o progresso local.", error);
    }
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
      setProgress((current) => {
        const savedAnswers = Object.fromEntries(
          Object.entries(answers).filter(([, answer]) => Boolean(answer)),
        );
        const previousAnswers = current.answersByExercise[exerciseId] ?? {};
        const answeredNow = Object.entries(savedAnswers).some(
          ([blankId, answer]) => previousAnswers[blankId] !== answer,
        );
        const answersUnchanged =
          Object.keys(previousAnswers).length === Object.keys(savedAnswers).length &&
          Object.entries(savedAnswers).every(
            ([blankId, answer]) => previousAnswers[blankId] === answer,
          );
        if (answersUnchanged && Object.keys(savedAnswers).length === 0) {
          return current;
        }

        const answersByExercise = { ...current.answersByExercise };
        if (Object.keys(savedAnswers).length === 0) {
          delete answersByExercise[exerciseId];
        } else {
          answersByExercise[exerciseId] = savedAnswers;
        }

        return {
          ...current,
          answersByExercise,
          updatedAtByExercise: answeredNow
            ? {
                ...current.updatedAtByExercise,
                [exerciseId]: Date.now(),
              }
            : current.updatedAtByExercise,
          lastExerciseId: answeredNow ? exerciseId : current.lastExerciseId,
        };
      });
    },
    [],
  );

  const resetExercise = useCallback((exerciseId: string) => {
    setProgress((current) => {
      const answersByExercise = { ...current.answersByExercise };
      const updatedAtByExercise = { ...current.updatedAtByExercise };
      delete answersByExercise[exerciseId];
      delete updatedAtByExercise[exerciseId];
      return {
        ...current,
        completedExerciseIds: current.completedExerciseIds.filter(
          (id) => id !== exerciseId,
        ),
        answersByExercise,
        updatedAtByExercise,
        lastExerciseId:
          current.lastExerciseId === exerciseId ? null : current.lastExerciseId,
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
    updatedAtByExercise: progress.updatedAtByExercise,
    lastExerciseId: progress.lastExerciseId,
    isCompleted,
    markCompleted,
    saveAnswers,
    resetExercise,
  };
}
