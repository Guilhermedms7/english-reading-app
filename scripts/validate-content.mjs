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
const exercises = [];
const warnings = [];
const blankRangeByLevel = {
  A1: { min: 12, max: 13 },
  A2: { min: 12, max: 13 },
  B1: { min: 12, max: 14 },
  B2: { min: 14, max: 16 },
  C1: { min: 14, max: 16 },
  C2: { min: 14, max: 16 },
};
const minDistractorsByLevel = {
  A1: 6,
  A2: 6,
  B1: 6,
  B2: 6,
  C1: 6,
  C2: 6,
};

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
    (exercise.reviewed !== undefined && typeof exercise.reviewed !== "boolean") ||
    typeof exercise.level !== "string" ||
    typeof exercise.category !== "string" ||
    typeof exercise.title !== "string" ||
    (exercise.tag !== undefined && typeof exercise.tag !== "string") ||
    typeof exercise.summary !== "string" ||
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
    !exercise.summary.trim()
  ) {
    errors.push(`${file}: título e resumo precisam ser válidos.`);
  }

  if ("durationMinutes" in exercise) {
    errors.push(`${file}: remova o campo obsoleto "durationMinutes".`);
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

  const blankRange = blankRangeByLevel[exercise.level] ?? { min: 12, max: 16 };
  if (answers.length < blankRange.min || answers.length > blankRange.max) {
    errors.push(
      `${file}: o exercício ${exercise.level} tem ${answers.length} lacunas; use entre ${blankRange.min} e ${blankRange.max}.`,
    );
  }

  if (answers.some((answer) => /\s/.test(answer))) {
    errors.push(`${file}: lacunas devem ser de uma palavra (sem espaços).`);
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

  const minDistractors = minDistractorsByLevel[exercise.level] ?? 6;
  if (exercise.distractors.length < minDistractors) {
    errors.push(
      `${file}: o nível ${exercise.level} precisa de pelo menos ${minDistractors} distratores; encontrou ${exercise.distractors.length}.`,
    );
  }

  const answerSet = new Set(answers);
  if (exercise.distractors.some((word) => answerSet.has(word))) {
    errors.push(`${file}: um distrator também aparece como resposta.`);
  }

  exercises.push({ ...exercise, sourceFile: file });
}

const exercisesByTopic = new Map();
const unreviewedCount = exercises.filter(
  (exercise) => exercise.reviewed !== true,
).length;
for (const exercise of exercises) {
  if (!exercise.topicId) {
    continue;
  }

  const topicExercises = exercisesByTopic.get(exercise.topicId) ?? [];
  topicExercises.push(exercise);
  exercisesByTopic.set(exercise.topicId, topicExercises);
}

for (const [topicId, topicExercises] of exercisesByTopic) {
  const levelsInTopic = new Set();
  const categoriesInTopic = new Set();
  for (const exercise of topicExercises) {
    if (levelsInTopic.has(exercise.level)) {
      errors.push(
        `${exercise.sourceFile}: topicId "${topicId}" tem mais de um exercício no nível ${exercise.level}.`,
      );
    }
    if (
      categoriesInTopic.size > 0 &&
      !categoriesInTopic.has(exercise.category)
    ) {
      errors.push(
        `${exercise.sourceFile}: topicId "${topicId}" usa categorias diferentes.`,
      );
    }
    levelsInTopic.add(exercise.level);
    categoriesInTopic.add(exercise.category);
  }

  if (topicExercises.length === 1) {
    warnings.push(
      `${topicExercises[0].sourceFile}: topicId "${topicId}" tem apenas um exercício.`,
    );
  }
}

warnings.unshift(`${unreviewedCount} história(s) ainda não revisada(s).`);

if (warnings.length > 0) {
  console.warn(`Avisos de conteúdo:\n- ${warnings.join("\n- ")}`);
}

if (errors.length > 0) {
  console.error(`Validação de conteúdo falhou:\n- ${errors.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log(`Conteúdo válido: ${files.length} exercício(s) verificado(s).`);
}
