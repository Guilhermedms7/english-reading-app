import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { exercises } from "../content/exercises";
import { migrateExerciseId } from "../content/exerciseIdMigrations";
import { parseParagraph } from "../content/parseParagraph";
import type { Exercise } from "../content/types";
import ClozeText from "../components/exercise/ClozeText";
import ExerciseProgress from "../components/exercise/ExerciseProgress";
import SuccessBanner from "../components/exercise/SuccessBanner";
import WordBank from "../components/exercise/WordBank";
import { useExercise, type ExerciseMode } from "../hooks/useExercise";
import { useProgress } from "../hooks/useProgress";
import { ptBR } from "../i18n/pt-BR";
import { getHigherLevelStory, getNextStory } from "../lib/nextStory";
import styles from "./ExercisePage.module.css";

export default function ExercisePage() {
  const { id } = useParams<"id">();
  const currentId = id ? migrateExerciseId(id) : id;
  if (id && currentId !== id) {
    return <Navigate to={`/historia/${currentId}`} replace />;
  }
  const exercise = exercises.find((story) => story.id === currentId);

  if (!exercise) {
    return (
      <main className={styles.container} id="main-content" tabIndex={-1}>
        <p>{ptBR.exerciseNotFound}</p>
      </main>
    );
  }

  return <ExerciseContent key={exercise.id} exercise={exercise} />;
}

function ExerciseContent({ exercise }: { exercise: Exercise }) {
  const [mode, setMode] = useState<ExerciseMode>("practice");
  const [missingAnswers, setMissingAnswers] = useState<number | null>(null);
  const [homeHref] = useState(() => {
    try {
      const lastSearch = window.sessionStorage.getItem(
        "english-reading-app:last-home-search",
      );
      return lastSearch ? `/?${lastSearch}` : "/";
    } catch (error) {
      console.warn("Não foi possível recuperar os filtros da home.", error);
      return "/";
    }
  });
  const {
    answersByExercise,
    completedExerciseIds,
    isCompleted,
    markCompleted,
    resetExercise,
    saveAnswers,
  } = useProgress();
  const {
    blanks,
    bank,
    answers,
    setAnswer,
    statusOf,
    usedWords,
    answeredCount,
    correctCount,
    resultCorrectCount,
    total,
    errors,
    isComplete,
    checked,
    checkAnswers,
    reset,
  } = useExercise(
    exercise,
    answersByExercise[exercise.id],
    mode,
  );
  const paragraphs = useMemo(
    () =>
      exercise.paragraphs.map((paragraph, index) =>
        parseParagraph(paragraph, index),
      ),
    [exercise.paragraphs],
  );

  useEffect(() => {
    saveAnswers(exercise.id, answers);
  }, [answers, exercise.id, saveAnswers]);

  useEffect(() => {
    if (isComplete) {
      markCompleted(exercise.id);
    }
  }, [exercise.id, isComplete, markCompleted]);

  function restart() {
    reset();
    resetExercise(exercise.id);
    setMissingAnswers(null);
  }

  function confirmReset() {
    if (window.confirm(ptBR.resetAnswersConfirmation)) {
      restart();
    }
  }

  function changeMode(nextMode: ExerciseMode) {
    if (nextMode === mode) {
      return;
    }

    if (
      answeredCount > 0 &&
      !window.confirm(ptBR.modeSwitchConfirmation)
    ) {
      return;
    }

    if (answeredCount > 0) {
      restart();
    }
    setMode(nextMode);
  }

  function answerBlank(blankId: string, word: string) {
    setAnswer(blankId, word);
    setMissingAnswers(null);
  }

  function handleCheckAnswers() {
    const firstEmptyBlank = blanks.find((blank) => !answers[blank.id]);
    if (firstEmptyBlank) {
      setMissingAnswers(total - answeredCount);
      document
        .getElementById(`blank-select-${firstEmptyBlank.id}`)
        ?.focus();
      return;
    }

    setMissingAnswers(null);
    checkAnswers();
  }

  const nextStory = getNextStory(exercise, exercises, completedExerciseIds);
  const higherLevelStory = getHigherLevelStory(exercise, exercises);

  return (
    <main className={styles.container} id="main-content" tabIndex={-1}>
      <header className={styles.header}>
        <Link className={styles.backLink} to={homeHref}>
          ← Histórias
        </Link>
        <h1>{exercise.title}</h1>
        <p>
          <span className={styles.level}>{exercise.level}</span>
          {ptBR.fillInstructions}
        </p>
      </header>
      <div
        className={styles.modePicker}
        role="group"
        aria-label={ptBR.exerciseMode}
      >
        <button
          type="button"
          aria-pressed={mode === "practice"}
          onClick={() => changeMode("practice")}
        >
          {ptBR.practiceMode}
        </button>
        <button
          type="button"
          aria-pressed={mode === "test"}
          onClick={() => changeMode("test")}
        >
          {ptBR.testMode}
        </button>
        {mode === "test" && (
          <span className={styles.modeDescription}>
            {ptBR.testModeDescription}
          </span>
        )}
      </div>
      {answeredCount > 0 && (
        <div className={styles.resetActions}>
          <button type="button" onClick={confirmReset}>
            {ptBR.resetAnswers}
          </button>
        </div>
      )}
      <ExerciseProgress
        answered={answeredCount}
        correct={correctCount}
        total={total}
        mode={mode}
      />
      <WordBank words={bank} usedWords={usedWords} />
      <ClozeText
        paragraphs={paragraphs}
        blanks={blanks}
        total={total}
        words={bank}
        answers={answers}
        onAnswer={answerBlank}
        statusOf={statusOf}
      />
      {mode === "test" && (
        <div className={styles.testActions}>
          {!isComplete && (
            <button type="button" onClick={handleCheckAnswers}>
              {checked ? ptBR.verifyAgain : ptBR.checkAnswers}
            </button>
          )}
          {checked && (
            <p role="status" aria-live="polite">
              {ptBR.testResult(resultCorrectCount, total)}
            </p>
          )}
          {missingAnswers !== null && (
            <p role="status" aria-live="polite">
              {ptBR.missingAnswers(missingAnswers)}
            </p>
          )}
        </div>
      )}
      {isComplete && (
        <SuccessBanner
          nextStory={nextStory}
          higherLevelStory={
            higherLevelStory
              ? { id: higherLevelStory.id, title: higherLevelStory.title }
              : undefined
          }
          homeHref={homeHref}
          score={
            mode === "practice"
              ? ptBR.practiceSuccess(correctCount, total, errors)
              : ptBR.testSuccess(resultCorrectCount, total)
          }
          onRestart={restart}
        />
      )}
      {isCompleted(exercise.id) && !isComplete && mode === "practice" && (
        <p className={styles.completedNotice}>{ptBR.completed}</p>
      )}
    </main>
  );
}
