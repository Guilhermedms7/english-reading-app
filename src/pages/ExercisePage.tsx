import { useEffect, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { exercises } from "../content/exercises";
import { migrateExerciseId } from "../content/exerciseIdMigrations";
import { parseParagraph } from "../content/parseParagraph";
import type { Exercise, Level } from "../content/types";
import ClozeText from "../components/exercise/ClozeText";
import ExerciseProgress from "../components/exercise/ExerciseProgress";
import SuccessBanner from "../components/exercise/SuccessBanner";
import WordBank from "../components/exercise/WordBank";
import { useExercise, type ExerciseMode } from "../hooks/useExercise";
import { useProgress } from "../hooks/useProgress";
import { ptBR } from "../i18n/pt-BR";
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

function getNextStory(exercise: Exercise) {
  const nextLevelOrder: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const nextLevelStory = exercise.topicId
    ? exercises
        .filter(
          (story) =>
            story.topicId === exercise.topicId &&
            nextLevelOrder.indexOf(story.level) >
              nextLevelOrder.indexOf(exercise.level),
        )
        .sort(
          (first, second) =>
            nextLevelOrder.indexOf(first.level) -
            nextLevelOrder.indexOf(second.level),
        )[0]
    : undefined;

  if (nextLevelStory) {
    return { ...nextLevelStory, isHigherLevel: true };
  }

  const currentIndex = exercises.findIndex(({ id }) => id === exercise.id);
  const nextStory = exercises[(currentIndex + 1) % exercises.length];
  return nextStory
    ? { ...nextStory, isHigherLevel: false }
    : undefined;
}

function ExerciseContent({ exercise }: { exercise: Exercise }) {
  const [mode, setMode] = useState<ExerciseMode>("practice");
  const {
    answersByExercise,
    isCompleted,
    markCompleted,
    markStarted,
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
    total,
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
    markStarted(exercise.id);
  }, [exercise.id, markStarted]);

  useEffect(() => {
    saveAnswers(exercise.id, answers);
  }, [answers, exercise.id, saveAnswers]);

  useEffect(() => {
    if (isComplete) {
      markCompleted(exercise.id);
    }
  }, [exercise.id, isComplete, markCompleted]);

  const nextStory = getNextStory(exercise);

  function restart() {
    reset();
    resetExercise(exercise.id);
  }

  return (
    <main className={styles.container} id="main-content" tabIndex={-1}>
      <header className={styles.header}>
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
          onClick={() => setMode("practice")}
        >
          {ptBR.practiceMode}
        </button>
        <button
          type="button"
          aria-pressed={mode === "test"}
          onClick={() => setMode("test")}
        >
          {ptBR.testMode}
        </button>
        {mode === "test" && (
          <span className={styles.modeDescription}>
            {ptBR.testModeDescription}
          </span>
        )}
      </div>
      <ExerciseProgress answered={answeredCount} total={total} />
      <WordBank words={bank} usedWords={usedWords} />
      <ClozeText
        paragraphs={paragraphs}
        blanks={blanks}
        total={total}
        words={bank}
        answers={answers}
        onAnswer={setAnswer}
        statusOf={statusOf}
      />
      {mode === "test" && (
        <div className={styles.testActions}>
          {!isComplete && (
            <button type="button" onClick={checkAnswers}>
              {checked ? ptBR.verifyAgain : ptBR.checkAnswers}
            </button>
          )}
          {checked && (
            <p role="status" aria-live="polite">
              {ptBR.testResult(correctCount, total)}
            </p>
          )}
        </div>
      )}
      {isComplete && (
        <SuccessBanner
          nextStory={nextStory}
          onRestart={restart}
        />
      )}
      {isCompleted(exercise.id) && !isComplete && mode === "practice" && (
        <p className={styles.completedNotice}>{ptBR.completed}</p>
      )}
    </main>
  );
}
