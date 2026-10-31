import type { ParagraphSegment } from "./types";

const blankPattern = /{{(.*?)}}/g;

export function parseParagraph(
  text: string,
  paragraphIndex = 0,
): ParagraphSegment[] {
  const segments: ParagraphSegment[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  let segmentIndex = 0;
  let blankIndex = 0;

  blankPattern.lastIndex = 0;

  while ((match = blankPattern.exec(text)) !== null) {
    if (match.index > cursor) {
      segments.push({
        id: `paragraph-${paragraphIndex}-text-${segmentIndex++}`,
        type: "text",
        value: text.slice(cursor, match.index),
      });
    }

    const answer = match[1];
    blankIndex += 1;
    if (!answer.trim()) {
      throw new Error(
        `A lacuna ${blankIndex} do parágrafo ${paragraphIndex + 1} está vazia.`,
      );
    }

    segments.push({
      id: `paragraph-${paragraphIndex}-blank-${blankIndex}`,
      type: "blank",
      answer,
    });
    cursor = match.index + match[0].length;
  }

  if (cursor < text.length || segments.length === 0) {
    segments.push({
      id: `paragraph-${paragraphIndex}-text-${segmentIndex}`,
      type: "text",
      value: text.slice(cursor),
    });
  }

  return segments;
}
