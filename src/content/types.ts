export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

export type Level = (typeof LEVELS)[number];

export const CATEGORY_CONFIG = [
  { id: "games", slug: "jogos", icon: "🎮" },
  { id: "series", slug: "series", icon: "📺" },
  { id: "anime", slug: "animes", icon: "🎌" },
  { id: "movies", slug: "filmes", icon: "▣" },
  { id: "real-world", slug: "mundo-real", icon: "🌍" },
] as const;

export type CategoryId = (typeof CATEGORY_CONFIG)[number]["id"];

export type Exercise = {
  id: string;
  topicId?: string;
  level: Level;
  category: CategoryId;
  title: string;
  summary: string;
  durationMinutes: number;
  instructions: string;
  paragraphs: string[];
  distractors: string[];
};

export type TextSegment = {
  id: string;
  type: "text";
  value: string;
};

export type BlankSegment = {
  id: string;
  type: "blank";
  answer: string;
};

export type ParagraphSegment = TextSegment | BlankSegment;
