import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseCompletedExerciseIds, useProgress } from "./useProgress";

describe("useProgress", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("persiste exercícios concluídos sem duplicá-los", () => {
    const { result } = renderHook(() => useProgress());

    act(() => {
      result.current.markCompleted("death-stranding-b2");
      result.current.markCompleted("death-stranding-b2");
    });

    expect(result.current.completedExerciseIds).toEqual([
      "death-stranding-b2",
    ]);
    expect(result.current.isCompleted("death-stranding-b2")).toBe(true);
    expect(
      JSON.parse(
        window.localStorage.getItem("english-reading-app:progress") ??
          "[]",
      ),
    ).toEqual({
      completedExerciseIds: ["death-stranding-b2"],
      answersByExercise: {},
      updatedAtByExercise: {},
      lastExerciseId: null,
    });
  });

  it("carrega o progresso salvo ao iniciar", () => {
    window.localStorage.setItem(
      "english-reading-app:progress",
      JSON.stringify({
        completedExerciseIds: ["death-stranding-b2"],
        answersByExercise: {},
        lastExerciseId: "death-stranding-b2",
      }),
    );
    const { result } = renderHook(() => useProgress());

    expect(result.current.isCompleted("death-stranding-b2")).toBe(true);
    expect(result.current.updatedAtByExercise).toEqual({});
  });

  it("migra IDs antigos em progresso, respostas e última história", () => {
    const answers = { "paragraph-0-blank-1": "world" };
    window.localStorage.setItem(
      "english-reading-app:progress",
      JSON.stringify({
        completedExerciseIds: ["minecraft-a1", "minecraft-a1"],
        answersByExercise: { "minecraft-a1": answers },
        lastExerciseId: "minecraft-a1",
      }),
    );
    const { result } = renderHook(() => useProgress());

    expect(result.current.completedExerciseIds).toEqual(["minecraft-a2"]);
    expect(result.current.isCompleted("minecraft-a2")).toBe(true);
    expect(result.current.answersByExercise["minecraft-a2"]).toEqual(answers);
    expect(result.current.lastExerciseId).toBe("minecraft-a2");
  });

  it("salva as respostas parciais e identifica a última história", () => {
    const { result } = renderHook(() => useProgress());
    const answers = { "paragraph-0-blank-1": "dangerous" };

    act(() => result.current.saveAnswers("death-stranding-b2", answers));

    expect(result.current.answersByExercise["death-stranding-b2"]).toEqual(
      answers,
    );
    expect(result.current.lastExerciseId).toBe("death-stranding-b2");
  });

  it("atualiza updatedAt somente quando uma resposta muda", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(100);
    const { result } = renderHook(() => useProgress());

    expect(result.current.updatedAtByExercise).toEqual({});
    act(() => result.current.saveAnswers("death-stranding-b2", {}));
    expect(result.current.updatedAtByExercise).toEqual({});
    expect(result.current.lastExerciseId).toBeNull();

    act(() =>
      result.current.saveAnswers("death-stranding-b2", {
        "paragraph-0-blank-1": "dangerous",
      }),
    );
    expect(result.current.updatedAtByExercise["death-stranding-b2"]).toBe(100);

    now.mockReturnValue(200);
    act(() =>
      result.current.saveAnswers("death-stranding-b2", {
        "paragraph-0-blank-1": "dangerous",
      }),
    );
    expect(result.current.updatedAtByExercise["death-stranding-b2"]).toBe(100);

    act(() =>
      result.current.saveAnswers("death-stranding-b2", {
        "paragraph-0-blank-1": "terrain",
      }),
    );
    expect(result.current.updatedAtByExercise["death-stranding-b2"]).toBe(200);
  });

  it("limpa respostas e conclusão ao refazer uma história", () => {
    const { result } = renderHook(() => useProgress());

    act(() => {
      result.current.markCompleted("death-stranding-b2");
      result.current.saveAnswers("death-stranding-b2", {
        "paragraph-0-blank-1": "dangerous",
      });
      result.current.resetExercise("death-stranding-b2");
    });

    expect(result.current.isCompleted("death-stranding-b2")).toBe(false);
    expect(result.current.answersByExercise["death-stranding-b2"]).toBeUndefined();
  });

  it("carrega o formato antigo de progresso sem perder conclusões", () => {
    window.localStorage.setItem(
      "english-reading-app:completed-exercises",
      JSON.stringify(["minecraft-a1"]),
    );
    const { result } = renderHook(() => useProgress());

    expect(result.current.isCompleted("minecraft-a2")).toBe(true);
  });

  it("falha explicitamente quando o progresso salvo está corrompido", () => {
    expect(() => parseCompletedExerciseIds("{")).toThrow(
      "O progresso salvo no navegador não é um JSON válido.",
    );
  });

  it("ignora o progresso local inválido sem impedir a leitura do hook", () => {
    window.localStorage.setItem("english-reading-app:progress", "{");
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { result } = renderHook(() => useProgress());

    expect(result.current.completedExerciseIds).toEqual([]);
    expect(result.current.answersByExercise).toEqual({});
    expect(warning).toHaveBeenCalled();
  });
});
