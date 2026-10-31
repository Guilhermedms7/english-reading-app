import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const exercisesDirectory = resolve(
  fileURLToPath(new URL("../src/content/exercises", import.meta.url)),
);
const files = (await readdir(exercisesDirectory)).filter((file) =>
  file.endsWith(".json"),
);
const exercises = await Promise.all(
  files.map(async (file) =>
    JSON.parse(await readFile(resolve(exercisesDirectory, file), "utf8")),
  ),
);
const requestedId = process.argv[2];

if (!requestedId || process.argv.length > 3) {
  console.error("Uso: npm run review:content -- <id|all>");
  process.exit(1);
}

const selectedExercises =
  requestedId === "all"
    ? exercises
    : exercises.filter((exercise) => exercise.id === requestedId);

if (selectedExercises.length === 0) {
  console.error(`Nenhum exercício encontrado com id "${requestedId}".`);
  process.exit(1);
}

function getSentence(paragraph, blank) {
  const precedingBoundaries = [
    ...paragraph.slice(0, blank.index).matchAll(/[.!?](?:["')\]]*)?\s/g),
  ];
  const lastBoundary = precedingBoundaries.at(-1);
  const sentenceStart = lastBoundary
    ? lastBoundary.index + lastBoundary[0].length
    : 0;
  const afterBlank = paragraph.slice(blank.index + blank[0].length);
  const nextBoundary = /[.!?](?:["')\]]*)(?=\s|$)/.exec(afterBlank);
  const sentenceEnd = nextBoundary
    ? blank.index + blank[0].length + nextBoundary.index + nextBoundary[0].length
    : paragraph.length;

  return paragraph
    .slice(sentenceStart, sentenceEnd)
    .replace(blank[0], "___");
}

const output = [];
for (const exercise of selectedExercises.sort((a, b) =>
  a.id.localeCompare(b.id),
)) {
  output.push(
    `## ${exercise.title} (${exercise.level})`,
    `**ID:** \`${exercise.id}\``,
    "",
  );
  const gaps = exercise.paragraphs.flatMap((paragraph) =>
    [...paragraph.matchAll(/{{([^{}]+)}}/g)].map((blank) => ({
      answer: blank[1],
      sentence: getSentence(paragraph, blank),
    })),
  );
  const answerWords = gaps.map((gap) => gap.answer);
  const wordBank = [...new Set([...answerWords, ...exercise.distractors])];
  output.push(
    `**Banco completo:** ${wordBank.map((word) => `\`${word}\``).join(", ")}`,
    "",
  );

  gaps.forEach((gap, index) => {
    output.push(
      `${index + 1}. ${gap.sentence}`,
      `   - Resposta: \`${gap.answer}\``,
      "",
    );
  });
}

console.log(output.join("\n"));
