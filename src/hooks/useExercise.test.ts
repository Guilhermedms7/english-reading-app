import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { exercises } from "../content/exercises";
import { useExercise } from "./useExercise";

const exercise = exercises.find(({ id }) => id === "death-stranding-b2");

if (!exercise) {
  throw new Error("O exercício Death Stranding B2 não foi carregado.");
}

describe("useExercise", () => {
  it("mantém cada história dentro do padrão de tamanho e lacunas", () => {
    for (const story of exercises) {
      const blanks = story.paragraphs.reduce(
        (total, paragraph) =>
          total + [...paragraph.matchAll(/{{.*?}}/g)].length,
        0,
      );

      expect(
        blanks,
        `${story.id} precisa ter entre 12 e 16 lacunas`,
      ).toBeGreaterThanOrEqual(12);
      expect(blanks, `${story.id} precisa ter entre 12 e 16 lacunas`).toBeLessThanOrEqual(16);

      const wordCount = story.paragraphs.reduce(
        (total, paragraph) =>
          total + (paragraph.match(/\b[\w'-]+\b/g)?.length ?? 0),
        0,
      );
      expect(
        wordCount,
        `${story.id} precisa ter entre 220 e 330 palavras`,
      ).toBeGreaterThanOrEqual(220);
      expect(wordCount, `${story.id} precisa ter entre 220 e 330 palavras`).toBeLessThanOrEqual(330);
      expect(
        story.paragraphs.length,
        `${story.id} precisa ter entre 6 e 10 parágrafos`,
      ).toBeGreaterThanOrEqual(6);
      expect(story.paragraphs.length).toBeLessThanOrEqual(10);

      let blanklessRun = 0;
      let longestBlanklessRun = 0;
      for (const paragraph of story.paragraphs) {
        blanklessRun = /{{.*?}}/.test(paragraph) ? 0 : blanklessRun + 1;
        longestBlanklessRun = Math.max(longestBlanklessRun, blanklessRun);
      }

      expect(
        longestBlanklessRun,
        `${story.id} não pode ter mais de 2 parágrafos consecutivos sem lacunas`,
      ).toBeLessThanOrEqual(2);
    }
  });

  it("deriva o total a partir das lacunas do exercício", () => {
    const { result } = renderHook(() => useExercise(exercise));

    expect(result.current.total).toBe(14);
    expect(result.current.blanks).toHaveLength(14);
    expect(result.current.isComplete).toBe(false);
  });

  it("só conclui quando todas as lacunas estão corretas", () => {
    const { result } = renderHook(() => useExercise(exercise));
    const firstBlank = result.current.blanks[0];

    act(() => result.current.setAnswer(firstBlank.id, "ancient"));
    expect(result.current.statusOf(firstBlank.id)).toBe("wrong");
    expect(result.current.isComplete).toBe(false);

    act(() => result.current.setAnswer(firstBlank.id, firstBlank.answer));
    expect(result.current.statusOf(firstBlank.id)).toBe("correct");
    expect(result.current.isComplete).toBe(false);

    act(() => {
      result.current.blanks.forEach((blank) => {
        result.current.setAnswer(blank.id, blank.answer);
      });
    });

    expect(result.current.correctCount).toBe(result.current.total);
    expect(result.current.isComplete).toBe(true);
  });

  it("monta o banco sem repetição e rastreia palavras usadas", () => {
    const { result } = renderHook(() => useExercise(exercise));
    const firstBlank = result.current.blanks[0];

    expect(result.current.bank).toHaveLength(20);
    expect(result.current.bank).toEqual(
      [...result.current.bank].sort((first, second) =>
        first.localeCompare(second),
      ),
    );

    act(() => result.current.setAnswer(firstBlank.id, "dangerous"));

    expect(result.current.usedWords.has("dangerous")).toBe(true);
  });

  it("limpa as respostas ao reiniciar", () => {
    const { result } = renderHook(() => useExercise(exercise));
    const firstBlank = result.current.blanks[0];

    act(() => result.current.setAnswer(firstBlank.id, "dangerous"));
    act(() => result.current.reset());

    expect(result.current.answers).toEqual({});
    expect(result.current.statusOf(firstBlank.id)).toBe("empty");
  });

  it("no modo teste não revela o feedback e risca palavras ao selecionar", () => {
    const { result } = renderHook(() => useExercise(exercise, {}, "test"));
    const firstBlank = result.current.blanks[0];

    act(() => result.current.setAnswer(firstBlank.id, "ancient"));

    expect(result.current.statusOf(firstBlank.id)).toBe("empty");
    expect(result.current.usedWords.has("ancient")).toBe(true);
    expect(result.current.isComplete).toBe(false);

    let checked = true;
    act(() => {
      checked = result.current.checkAnswers();
    });
    expect(checked).toBe(false);
    expect(result.current.statusOf(firstBlank.id)).toBe("empty");

    act(() => {
      result.current.blanks.forEach((blank) => {
        result.current.setAnswer(blank.id, blank.answer);
      });
    });
    act(() => {
      checked = result.current.checkAnswers();
    });

    expect(result.current.statusOf(firstBlank.id)).toBe("correct");
    expect(result.current.usedWords.has(firstBlank.answer)).toBe(true);
    expect(result.current.isComplete).toBe(true);
    expect(checked).toBe(true);
  });

  it("no modo teste só conclui ao verificar todas as respostas corretas", () => {
    const { result } = renderHook(() => useExercise(exercise, {}, "test"));

    act(() => {
      result.current.blanks.forEach((blank) => {
        result.current.setAnswer(blank.id, blank.answer);
      });
    });

    expect(result.current.isComplete).toBe(false);
    act(() => {
      result.current.checkAnswers();
    });
    expect(result.current.isComplete).toBe(true);
  });

  it("conta cada escolha errada na prática e zera a contagem ao reiniciar", () => {
    const { result } = renderHook(() => useExercise(exercise));
    const firstBlank = result.current.blanks[0];

    act(() => {
      result.current.setAnswer(firstBlank.id, "ancient");
      result.current.setAnswer(firstBlank.id, "silent");
    });

    expect(result.current.errors).toBe(2);
    act(() => result.current.reset());
    expect(result.current.errors).toBe(0);
  });

  it("recalcula acerto, banco e progresso ao trocar ou limpar uma resposta certa", () => {
    const { result } = renderHook(() => useExercise(exercise));
    const firstBlank = result.current.blanks[0];
    const correctAnswer = firstBlank.answer;
    const wrongAnswer = "ancient";

    act(() => result.current.setAnswer(firstBlank.id, correctAnswer));
    expect(result.current.statusOf(firstBlank.id)).toBe("correct");
    expect(result.current.correctCount).toBe(1);
    expect(result.current.usedWords.has(correctAnswer)).toBe(true);

    act(() => result.current.setAnswer(firstBlank.id, wrongAnswer));
    expect(result.current.statusOf(firstBlank.id)).toBe("wrong");
    expect(result.current.correctCount).toBe(0);
    expect(result.current.answeredCount).toBe(1);
    expect(result.current.usedWords.has(correctAnswer)).toBe(false);
    expect(result.current.usedWords.has(wrongAnswer)).toBe(false);
    expect(result.current.errors).toBe(1);

    act(() => result.current.setAnswer(firstBlank.id, ""));
    expect(result.current.statusOf(firstBlank.id)).toBe("empty");
    expect(result.current.correctCount).toBe(0);
    expect(result.current.answeredCount).toBe(0);
    expect(result.current.answers[firstBlank.id]).toBe("");
  });

  it("mantém lacunas editáveis depois da verificação e limpa o estado só da alterada", () => {
    const { result } = renderHook(() => useExercise(exercise, {}, "test"));

    act(() => {
      result.current.blanks.forEach((blank, index) => {
        result.current.setAnswer(
          blank.id,
          index === 0 ? "ancient" : blank.answer,
        );
      });
    });
    act(() => {
      result.current.checkAnswers();
    });

    const firstBlank = result.current.blanks[0];
    const secondBlank = result.current.blanks[1];
    expect(result.current.statusOf(firstBlank.id)).toBe("wrong");
    expect(result.current.statusOf(secondBlank.id)).toBe("correct");

    act(() => result.current.setAnswer(secondBlank.id, "silent"));
    expect(result.current.statusOf(firstBlank.id)).toBe("wrong");
    expect(result.current.statusOf(secondBlank.id)).toBe("empty");
    expect(result.current.usedWords.has(secondBlank.answer)).toBe(false);
    expect(result.current.isComplete).toBe(false);

    act(() => {
      result.current.setAnswer(firstBlank.id, firstBlank.answer);
      result.current.setAnswer(secondBlank.id, secondBlank.answer);
    });
    act(() => {
      result.current.checkAnswers();
    });
    expect(result.current.statusOf(firstBlank.id)).toBe("correct");
    expect(result.current.isComplete).toBe(true);
  });
});
