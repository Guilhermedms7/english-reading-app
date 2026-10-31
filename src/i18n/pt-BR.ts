export const ptBR = {
  appTitle: "Prática de leitura em inglês",
  allCategories: "Todas",
  allLevels: "Todos",
  blankLabel: (number: number, total: number) =>
    `Lacuna ${number} de ${total}`,
  blankPlaceholder: "Selecione",
  blankFeedback: (status: "empty" | "correct" | "wrong") => {
    if (status === "correct") {
      return "Resposta correta.";
    }

    return status === "wrong" ? "Resposta incorreta." : "";
  },
  checkAnswers: "Verificar respostas",
  completed: "Concluído",
  continueStory: "Continuar →",
  continueHeading: "Em andamento",
  blankCount: (total: number) => `${total} lacunas`,
  exerciseNotFound: "Esta história não foi encontrada.",
  exerciseProgress: "Progresso da história",
  exerciseMode: "Modo do exercício",
  fillInstructions: "Preencha as lacunas usando pistas do contexto",
  filtersCategory: "Categoria",
  filtersLevel: "Nível",
  homeHeading: "Histórias para praticar inglês",
  new: "Novo",
  nextStory: "Próxima história",
  noStories: "Nenhuma história encontrada com esses filtros.",
  notFound: "Esta página não foi encontrada.",
  practiceMode: "Prática",
  progressLabel: (answered: number, total: number) =>
    `${answered} de ${total} lacunas`,
  restart: "Refazer",
  skipToContent: "Pular para o conteúdo",
  testMode: "Teste",
  testModeDescription:
    "Confira suas respostas ao final, sem feedback imediato.",
  testResult: (correct: number, total: number) =>
    `Resultado: ${correct} de ${total} respostas corretas.`,
  verifyAgain: "Verificar novamente",
  viewStories: "Voltar às histórias",
  levelLabel: (level: string) => `Nível ${level}`,
  nextLevel: (title: string) => `Subir de nível: ${title}`,
  levelBandOptions: [
    { id: "A", label: "A1–A2 · iniciante" },
    { id: "B", label: "B1–B2 · intermediário" },
    { id: "C", label: "C1–C2 · avançado" },
  ],
  categoryLabels: {
    games: "Jogos",
    series: "Séries",
    anime: "Animes",
    movies: "Filmes",
    "real-world": "Mundo real",
  },
  minutes: (minutes: number) => `~${minutes} min`,
  successMessage: "Parabéns! Você completou todas as respostas corretamente!",
  wordBankHeading: "Banco de palavras",
} as const;
