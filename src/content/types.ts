export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

export type Level = (typeof LEVELS)[number];

export type CategoryId =
  | "games"
  | "series"
  | "anime"
  | "movies"
  | "real-world";

export type Exercise = {
  id: string;
  topicId?: string;
  reviewed?: boolean;
  level: Level;
  category: CategoryId;
  title: string;
  tag?: string;
  summary: string;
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
