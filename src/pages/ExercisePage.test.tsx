import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { exercises } from "../content/exercises";
import ExercisePage from "./ExercisePage";

const deathStranding = exercises.find(
  ({ id }) => id === "death-stranding-b2",
);

if (!deathStranding) {
  throw new Error("O exercício Death Stranding B2 não foi carregado.");
}

const answers = deathStranding.paragraphs.flatMap((paragraph) =>
  [...paragraph.matchAll(/{{(.*?)}}/g)].map((match) => match[1]),
);

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

function renderExercise(path = "/historia/death-stranding-b2") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/historia/:id" element={<ExercisePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ExercisePage", () => {
  it("redireciona links antigos para o ID com o nível atualizado", () => {
    renderExercise("/historia/minecraft-a1");

    expect(
      screen.getByRole("heading", { name: "Minecraft" }),
    ).toBeInTheDocument();
  });

  it("permite editar uma resposta certa e recalcula progresso, erros e banner", () => {
    renderExercise();
    const firstBlank = screen.getAllByRole("combobox")[0];

    fireEvent.change(firstBlank, { target: { value: answers[0] } });
    expect(firstBlank).not.toHaveAttribute("aria-invalid");
    expect(screen.getByText("1 de 14 corretas")).toBeVisible();
    expect(firstBlank).toBeEnabled();

    answers.slice(1).forEach((answer, index) => {
      fireEvent.change(screen.getAllByRole("combobox")[index + 1], {
        target: { value: answer },
      });
    });
    expect(screen.getByText(/Parabéns!/)).toBeVisible();
    expect(screen.getByText("14 de 14 · 0 erros")).toBeVisible();

    fireEvent.change(firstBlank, { target: { value: answers[1] } });
    expect(firstBlank).toHaveAttribute("aria-invalid", "true");
    expect(firstBlank).toBeEnabled();
    expect(screen.getByText("13 de 14 corretas")).toBeVisible();
    expect(screen.queryByText(/Parabéns!/)).not.toBeInTheDocument();
    expect(screen.getByLabelText(answers[0])).toBeInTheDocument();

    fireEvent.change(firstBlank, { target: { value: "" } });
    expect(firstBlank).toHaveValue("");
    expect(screen.getByText("13 de 14 corretas")).toBeVisible();
    expect(
      JSON.parse(
        window.localStorage.getItem("english-reading-app:progress") ?? "{}",
      ).completedExerciseIds,
    ).toContain("death-stranding-b2");

      fireEvent.change(firstBlank, { target: { value: answers[0] } });
      expect(screen.getByText(/Parabéns!/)).toBeVisible();
      expect(screen.getByText("14 de 14 · 1 erro")).toBeVisible();
  });

  it("não verifica lacunas vazias e leva o foco à primeira", () => {
    renderExercise();
    fireEvent.click(screen.getByRole("button", { name: "Teste" }));

    const blanks = screen.getAllByRole("combobox");
    const verifyButton = screen.getByRole("button", {
      name: "Verificar respostas",
    });
    expect(verifyButton).toBeEnabled();
    answers.slice(0, 11).forEach((answer, index) => {
      fireEvent.change(blanks[index], { target: { value: answer } });
    });
    fireEvent.click(verifyButton);

    expect(screen.getByRole("status")).toHaveTextContent("Faltam 3 lacunas");
    expect(blanks[11]).toHaveFocus();
    expect(screen.queryByText("Resposta incorreta.")).not.toBeInTheDocument();
  });

  it("revela o resultado no teste e permite corrigir apenas as erradas", () => {
    renderExercise();
    fireEvent.click(screen.getByRole("button", { name: "Teste" }));

    const blanks = screen.getAllByRole("combobox");
    answers.forEach((answer, index) => {
      fireEvent.change(blanks[index], {
        target: { value: index === 0 ? "ancient" : answer },
      });
    });

    expect(screen.queryByText(/Parabéns!/)).not.toBeInTheDocument();
    expect(screen.queryByText("Resposta incorreta.")).not.toBeInTheDocument();
    expect(screen.getByLabelText("ancient, usada")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Verificar respostas" }),
    );

    expect(blanks[0]).toHaveAttribute("aria-invalid", "true");
    expect(blanks[0]).toBeEnabled();
    expect(blanks[1]).toBeEnabled();
    expect(screen.getByText("Resultado: 13 de 14 respostas corretas.")).toBeVisible();
    expect(screen.queryByText(/Parabéns!/)).not.toBeInTheDocument();

    fireEvent.change(blanks[0], { target: { value: answers[0] } });
    expect(blanks[0]).not.toHaveAttribute("aria-invalid");
    expect(screen.getByText("Resultado: 13 de 14 respostas corretas.")).toBeVisible();
    fireEvent.click(
      screen.getByRole("button", { name: "Verificar novamente" }),
    );

    expect(blanks[0]).toBeEnabled();
    expect(screen.getByText(/Parabéns!/)).toBeVisible();
    expect(screen.getByText("14 de 14 respondidas")).toBeVisible();
    expect(screen.getByText("Resultado: 14 de 14 respostas corretas.")).toBeVisible();
    expect(screen.getByText("14 de 14")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Próxima história" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Refazer" })).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Voltar às histórias" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Refazer" }));
    expect(screen.queryByText(/Parabéns!/)).not.toBeInTheDocument();
    expect(screen.getAllByRole("combobox")[0]).toHaveValue("");
    expect(
      JSON.parse(
        window.localStorage.getItem("english-reading-app:progress") ?? "{}",
      ).completedExerciseIds,
    ).not.toContain("death-stranding-b2");
    expect(
      JSON.parse(
        window.localStorage.getItem("english-reading-app:progress") ?? "{}",
      ).answersByExercise["death-stranding-b2"],
    ).toBeUndefined();
  });

  it("conta erros na prática e mostra a nota ao concluir", () => {
    renderExercise();
    const blanks = screen.getAllByRole("combobox");

    fireEvent.change(blanks[0], { target: { value: "ancient" } });
    fireEvent.change(blanks[0], { target: { value: answers[0] } });
    answers.slice(1).forEach((answer, index) => {
      fireEvent.change(blanks[index + 1], { target: { value: answer } });
    });

    expect(screen.getByText("14 de 14 · 1 erro")).toBeVisible();
  });

  it("confirma a troca de modo e reinicia as respostas se aceita", () => {
    renderExercise();
    const blank = screen.getAllByRole("combobox")[0];
    fireEvent.change(blank, { target: { value: answers[0] } });

    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    fireEvent.click(screen.getByRole("button", { name: "Teste" }));
    expect(confirm).toHaveBeenCalledWith(
      "Trocar de modo reinicia o exercício",
    );
    expect(screen.getByRole("button", { name: "Prática" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(blank).toHaveValue(answers[0]);

    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Teste" }));
    expect(screen.getByRole("button", { name: "Teste" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByRole("combobox")[0]).toHaveValue("");
    expect(
      JSON.parse(
        window.localStorage.getItem("english-reading-app:progress") ?? "{}",
      ).answersByExercise["death-stranding-b2"],
    ).toBeUndefined();
  });

  it("oferece reset das lacunas e apaga respostas/conclusão só após confirmar", () => {
    renderExercise();
    const blank = screen.getAllByRole("combobox")[0];
    fireEvent.change(blank, { target: { value: answers[0] } });

    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    fireEvent.click(screen.getByRole("button", { name: "Resetar lacunas" }));
    expect(confirm).toHaveBeenCalledWith(
      "Resetar as lacunas desta história? Suas respostas e conclusão serão apagadas.",
    );
    expect(blank).toHaveValue(answers[0]);

    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Resetar lacunas" }));
    expect(screen.getAllByRole("combobox")[0]).toHaveValue("");
    expect(
      screen.queryByRole("button", { name: "Resetar lacunas" }),
    ).not.toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem("english-reading-app:progress") ?? "{}",
      ).answersByExercise["death-stranding-b2"],
    ).toBeUndefined();
  });

  it("volta à home mantendo a última query de filtros", () => {
    window.sessionStorage.setItem(
      "english-reading-app:last-home-search",
      "nivel=B&categoria=jogos&q=craft",
    );
    renderExercise();

    expect(screen.getByRole("link", { name: "← Histórias" })).toHaveAttribute(
      "href",
      "/?nivel=B&categoria=jogos&q=craft",
    );
  });
});
