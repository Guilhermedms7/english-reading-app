import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const exercisesDirectory = resolve(
  fileURLToPath(new URL("../src/content/exercises", import.meta.url)),
);
const files = (await readdir(exercisesDirectory)).filter((file) =>
  file.endsWith(".json"),
);
const errors = [];
const exerciseIds = new Set();
const levels = new Set(["A1", "A2", "B1", "B2", "C1", "C2"]);
const categories = new Set(["games", "series", "anime", "movies", "real-world"]);

for (const file of files) {
  const filePath = resolve(exercisesDirectory, file);
  let exercise;

  try {
    exercise = JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error instanceof SyntaxError) {
      errors.push(`${file}: JSON inválido (${error.message}).`);
      continue;
    }

    throw error;
  }

  if (!exercise || typeof exercise !== "object" || Array.isArray(exercise)) {
    errors.push(`${file}: o conteúdo precisa ser um objeto de exercício.`);
    continue;
  }

  if (
    typeof exercise.id !== "string" ||
    (exercise.topicId !== undefined && typeof exercise.topicId !== "string") ||
    typeof exercise.level !== "string" ||
    typeof exercise.category !== "string" ||
    typeof exercise.title !== "string" ||
    typeof exercise.summary !== "string" ||
    typeof exercise.durationMinutes !== "number" ||
    !Array.isArray(exercise.paragraphs) ||
    !Array.isArray(exercise.distractors)
  ) {
    errors.push(`${file}: faltam campos obrigatórios do exercício.`);
    continue;
  }

  if (!levels.has(exercise.level)) {
    errors.push(`${file}: nível "${exercise.level}" não é válido.`);
  }

  if (!categories.has(exercise.category)) {
    errors.push(`${file}: categoria "${exercise.category}" não é válida.`);
  }

  if (
    !exercise.title.trim() ||
    !exercise.summary.trim() ||
    !Number.isInteger(exercise.durationMinutes) ||
    exercise.durationMinutes < 1
  ) {
    errors.push(`${file}: título, resumo e duração precisam ser válidos.`);
  }

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*-(?:a1|a2|b1|b2|c1|c2)$/.test(exercise.id)
  ) {
    errors.push(`${file}: id "${exercise.id}" deve terminar com o nível em minúsculas.`);
  }

  if (exerciseIds.has(exercise.id)) {
    errors.push(`${file}: id de exercício duplicado "${exercise.id}".`);
  } else {
    exerciseIds.add(exercise.id);
  }

  const answers = [];
  let blanklessParagraphRun = 0;
  let longestBlanklessParagraphRun = 0;
  for (const paragraph of exercise.paragraphs) {
    if (typeof paragraph !== "string") {
      errors.push(`${file}: cada parágrafo precisa ser um texto.`);
      continue;
    }

    const paragraphAnswers = [...paragraph.matchAll(/{{(.*?)}}/g)];
    for (const match of paragraphAnswers) {
      const answer = match[1];
      if (!answer.trim()) {
        errors.push(`${file}: há uma lacuna vazia {{}}.`);
      }
      answers.push(answer);
    }

    blanklessParagraphRun =
      paragraphAnswers.length === 0 ? blanklessParagraphRun + 1 : 0;
    longestBlanklessParagraphRun = Math.max(
      longestBlanklessParagraphRun,
      blanklessParagraphRun,
    );
  }

  if (longestBlanklessParagraphRun > 2) {
    errors.push(
      `${file}: há ${longestBlanklessParagraphRun} parágrafos consecutivos sem lacunas; redistribua as respostas para deixar no máximo 2.`,
    );
  }

  if (answers.length < 12 || answers.length > 16) {
    errors.push(
      `${file}: o exercício tem ${answers.length} lacunas; use entre 12 e 16.`,
    );
  }

  const wordCount = exercise.paragraphs.reduce(
    (count, paragraph) =>
      count + (typeof paragraph === "string" ? paragraph.match(/\b[\w'-]+\b/g)?.length ?? 0 : 0),
    0,
  );
  if (wordCount < 220 || wordCount > 330) {
    errors.push(
      `${file}: o texto tem ${wordCount} palavras; use entre 220 e 330.`,
    );
  }

  if (exercise.paragraphs.length < 6 || exercise.paragraphs.length > 10) {
    errors.push(
      `${file}: o texto tem ${exercise.paragraphs.length} parágrafos; use entre 6 e 10.`,
    );
  }

  const distractorSet = new Set(exercise.distractors);
  if (distractorSet.size !== exercise.distractors.length) {
    errors.push(`${file}: há distratores repetidos.`);
  }

  const answerSet = new Set(answers);
  if (exercise.distractors.some((word) => answerSet.has(word))) {
    errors.push(`${file}: um distrator também aparece como resposta.`);
  }
}

if (errors.length > 0) {
  console.error(`Validação de conteúdo falhou:\n- ${errors.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log(`Conteúdo válido: ${files.length} exercício(s) verificado(s).`);
}
