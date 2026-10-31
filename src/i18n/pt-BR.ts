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
  missingAnswers: (count: number) =>
    `Faltam ${count} ${count === 1 ? "lacuna" : "lacunas"}`,
  completed: "Concluído",
  continueStory: "Continuar →",
  continueHeading: "Em andamento",
  blankCount: (total: number) => `${total} lacunas`,
  exerciseNotFound: "Esta história não foi encontrada.",
  exerciseProgress: "Progresso da história",
  exerciseMode: "Modo do exercício",
  fillInstructions: "Preencha as lacunas usando pistas do contexto",
  practiceProgress: (correct: number, total: number) =>
    `${correct} de ${total} corretas`,
  practiceSuccess: (correct: number, total: number, errors: number) =>
    `${correct} de ${total} · ${errors} ${errors === 1 ? "erro" : "erros"}`,
  testSuccess: (correct: number, total: number) =>
    `${correct} de ${total}`,
  modeSwitchConfirmation: "Trocar de modo reinicia o exercício",
  resetAnswers: "Resetar lacunas",
  resetAnswersConfirmation:
    "Resetar as lacunas desta história? Suas respostas e conclusão serão apagadas.",
  testProgress: (answered: number, total: number) =>
    `${answered} de ${total} respondidas`,
  filtersCategory: "Categoria",
  filtersLevel: "Nível",
  searchLabel: "Buscar histórias",
  searchPlaceholder: "Buscar por título, resumo ou tag",
  clearFilters: "Limpar filtros",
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
  successMessage: "Parabéns! Você completou todas as respostas corretamente!",
  allStoriesCompleted: "Você concluiu todas as histórias!",
  wordBankHeading: "Banco de palavras",
} as const;
