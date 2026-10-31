import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const exercisesDirectory = resolve(
  fileURLToPath(new URL("../src/content/exercises", import.meta.url)),
);
const files = (await readdir(exercisesDirectory)).filter((file) =>
  file.endsWith(".json"),
);
const levelOrder = ["A1", "A2", "B1", "B2", "C1", "C2"];
const categoryLabels = {
  games: "Jogos",
  series: "Séries",
  anime: "Animes",
  movies: "Filmes",
  "real-world": "Mundo real",
};
const exercises = (await Promise.all(
  files.map(async (file) =>
    JSON.parse(await readFile(resolve(exercisesDirectory, file), "utf8")),
  ),
)).sort(
  (first, second) =>
    levelOrder.indexOf(first.level) - levelOrder.indexOf(second.level) ||
    first.title.localeCompare(second.title, "pt-BR"),
);
const args = process.argv.slice(2);
const requestedId = args[0];
let batchSize;
let outputDirectory;

for (let index = 1; index < args.length; index += 1) {
  if (args[index] === "--batch") {
    batchSize = Number(args[index + 1]);
    index += 1;
  } else if (args[index] === "--out") {
    outputDirectory = args[index + 1];
    index += 1;
  } else {
    console.error(`Opção desconhecida: ${args[index]}`);
    process.exit(1);
  }
}

if (
  !requestedId ||
  !["all", ...exercises.map((exercise) => exercise.id)].includes(requestedId) ||
  (batchSize !== undefined &&
    (!Number.isInteger(batchSize) || batchSize < 1)) ||
  (outputDirectory !== undefined && !outputDirectory) ||
  (outputDirectory && requestedId !== "all")
) {
  console.error(
    "Uso: npm run review:content -- <id|all> [--batch N] [--out diretório]",
  );
  process.exit(1);
}

function getGaps(exercise) {
  let number = 0;
  return exercise.paragraphs.map((paragraph) =>
    paragraph.replace(/{{([^{}]+)}}/g, (_match, answer) => {
      number += 1;
      return `[${number}: ___]`;
    }),
  );
}

function renderExercise(exercise) {
  const paragraphs = getGaps(exercise);
  const answers = exercise.paragraphs.flatMap((paragraph) =>
    [...paragraph.matchAll(/{{([^{}]+)}}/g)].map((match) => match[1]),
  );
  const wordCount = exercise.paragraphs.reduce(
    (count, paragraph) =>
      count + (paragraph.match(/\b[\w'-]+\b/g)?.length ?? 0),
    0,
  );
  const wordBank = [...new Set([...answers, ...exercise.distractors])].sort(
    (first, second) => first.localeCompare(second, "en"),
  );
  const answerRows = answers
    .map((answer, index) => `| ${index + 1} | ${answer} |`)
    .join("\n");
  const distractorList = exercise.distractors
    .map((word) => `- ${word}`)
    .join("\n");
  const wordBankList = wordBank.map((word) => `- ${word}`).join("\n");

  return [
    `## ${exercise.title}`,
    "",
    `**ID:** \`${exercise.id}\``,
    `**Nível:** ${exercise.level} · **Categoria:** ${categoryLabels[exercise.category] ?? exercise.category}`,
    `**Contagem:** ${wordCount} palavras · ${answers.length} lacunas · ${exercise.distractors.length} distratores`,
    "",
    "### Texto completo",
    "",
    paragraphs.join("\n\n"),
    "",
    "### Nº → resposta",
    "",
    "| Nº | Resposta |",
    "|---:|---|",
    answerRows,
    "",
    "### Distratores",
    "",
    distractorList || "- Nenhum",
    "",
    "### Banco completo (ordem alfabética)",
    "",
    wordBankList,
  ].join("\n");
}

function renderBatch(exercisesInBatch, batchNumber) {
  return [
    `# Lote ${String(batchNumber).padStart(2, "0")}`,
    "",
    ...exercisesInBatch.map(renderExercise),
  ].join("\n\n");
}

const orderedExercises = [...exercises];
const minecraftIndex = orderedExercises.findIndex(
  (exercise) => exercise.id === "minecraft-a2",
);
if (minecraftIndex >= 0) {
  orderedExercises.unshift(orderedExercises.splice(minecraftIndex, 1)[0]);
}

if (requestedId !== "all") {
  const exercise = orderedExercises.find(
    (candidate) => candidate.id === requestedId,
  );
  console.log(renderExercise(exercise));
} else if (outputDirectory) {
  const size = batchSize ?? 4;
  const outputPath = resolve(process.cwd(), outputDirectory);
  const batches = [];
  for (let index = 0; index < orderedExercises.length; index += size) {
    batches.push(orderedExercises.slice(index, index + size));
  }

  await mkdir(outputPath, { recursive: true });
  const readme = [
    "# Lotes de revisão editorial",
    "",
    `Catálogo dividido em ${batches.length} lotes de até ${size} histórias.`,
    "",
    ...batches.flatMap((batch, index) => [
      `## Lote ${String(index + 1).padStart(2, "0")} — lote-${String(index + 1).padStart(2, "0")}.md`,
      ...batch.map(
        (exercise) => `- ${exercise.title} (\`${exercise.id}\`, ${exercise.level})`,
      ),
      "",
    ]),
  ].join("\n");

  for (const [index, batch] of batches.entries()) {
    const fileName = `lote-${String(index + 1).padStart(2, "0")}.md`;
    await writeFile(resolve(outputPath, fileName), renderBatch(batch, index + 1));
  }
  await writeFile(resolve(outputPath, "LEIAME.md"), readme);
  console.log(
    `Gerados ${batches.length} lotes em ${outputPath} (Minecraft no lote 01).`,
  );
} else if (batchSize !== undefined) {
  for (let index = 0; index < orderedExercises.length; index += batchSize) {
    console.log(renderBatch(orderedExercises.slice(index, index + batchSize), index / batchSize + 1));
  }
} else {
  console.log(orderedExercises.map(renderExercise).join("\n\n"));
}
