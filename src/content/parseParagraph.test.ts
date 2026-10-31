import { describe, expect, it } from "vitest";
import { parseParagraph } from "./parseParagraph";

describe("parseParagraph", () => {
  it("separa texto e lacunas preservando a resposta", () => {
    expect(parseParagraph("Travel became {{dangerous}} after the event.")).toEqual([
      {
        id: "paragraph-0-text-0",
        type: "text",
        value: "Travel became ",
      },
      {
        id: "paragraph-0-blank-1",
        type: "blank",
        answer: "dangerous",
      },
      {
        id: "paragraph-0-text-1",
        type: "text",
        value: " after the event.",
      },
    ]);
  });

  it("atribui ids consistentes e distintos entre parágrafos", () => {
    const firstParse = parseParagraph("{{one}} and {{two}}", 2);
    const secondParse = parseParagraph("{{one}} and {{two}}", 2);
    const ids = firstParse.map((segment) => segment.id);

    expect(secondParse.map((segment) => segment.id)).toEqual(ids);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[0]).toBe("paragraph-2-blank-1");
  });

  it("retorna o parágrafo sem lacunas como um segmento de texto", () => {
    expect(parseParagraph("No blanks here.")).toEqual([
      {
        id: "paragraph-0-text-0",
        type: "text",
        value: "No blanks here.",
      },
    ]);
  });

  it("falha com uma lacuna vazia", () => {
    expect(() => parseParagraph("This is {{}} empty.")).toThrow(
      "A lacuna 1 do parágrafo 1 está vazia.",
    );
  });
});
