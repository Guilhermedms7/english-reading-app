import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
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

  it("oferece uma correção final e mostra o resultado no modo teste", () => {
    renderExercise();
    fireEvent.click(screen.getByRole("button", { name: "Teste" }));

    const blanks = screen.getAllByRole("combobox");
    fireEvent.change(blanks[0], { target: { value: answers[0] } });

    expect(blanks[0]).toHaveAttribute("aria-invalid", "false");
    expect(screen.queryByText("Resposta correta.")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Verificar respostas" }),
    );

    expect(blanks[0]).toHaveAttribute("aria-invalid", "false");
    expect(screen.getByText("Resposta correta.")).toBeInTheDocument();
    expect(screen.getByText("Resultado: 1 de 14 respostas corretas.")).toBeVisible();
  });

  it("conclui o teste, risca respostas corretas e oferece ações finais", () => {
    renderExercise();
    fireEvent.click(screen.getByRole("button", { name: "Teste" }));

    const blanks = screen.getAllByRole("combobox");
    answers.forEach((answer, index) => {
      fireEvent.change(blanks[index], { target: { value: answer } });
    });

    expect(screen.queryByText(/Parabéns!/)).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Verificar respostas" }),
    );

    expect(screen.getByText(/Parabéns!/)).toBeVisible();
    expect(screen.getByText("Resultado: 14 de 14 respostas corretas.")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Próxima história" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Refazer" })).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Voltar às histórias" }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("dangerous, usada"),
    ).toBeInTheDocument();
  });
});
