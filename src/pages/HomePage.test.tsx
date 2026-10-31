import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import HomePage from "./HomePage";

beforeEach(() => {
  window.localStorage.clear();
});

function SearchSnapshot() {
  const location = useLocation();
  return <output aria-label="Filtros na URL">{location.search}</output>;
}

describe("HomePage", () => {
  it("aplica filtros de nível e categoria e os mantém na URL", () => {
    render(
      <MemoryRouter initialEntries={["/?nivel=B"]}>
        <HomePage />
        <SearchSnapshot />
      </MemoryRouter>,
    );

    const main = screen.getByRole("main");
    expect(within(main).getByRole("link", { name: /Death Stranding/ })).toBeVisible();
    expect(
      within(main).queryByRole("link", { name: /Minecraft/ }),
    ).not.toBeInTheDocument();

    fireEvent.click(within(main).getByRole("button", { name: /Jogos/ }));

    expect(screen.getByLabelText("Filtros na URL")).toHaveTextContent(
      "?nivel=B&categoria=jogos",
    );
    expect(within(main).getByRole("link", { name: /Death Stranding/ })).toBeVisible();
    expect(
      within(main).queryByRole("link", { name: /Stranger Things/ }),
    ).not.toBeInTheDocument();
  });

  it("filtra os animes pelo novo slug compartilhável", () => {
    render(
      <MemoryRouter initialEntries={["/?categoria=animes"]}>
        <HomePage />
        <SearchSnapshot />
      </MemoryRouter>,
    );

    const main = screen.getByRole("main");
    expect(
      within(main).getByRole("link", { name: /Cyberpunk: Edgerunners \(Season 1\)/ }),
    ).toBeVisible();
    expect(
      within(main).getByRole("link", { name: /Cyberpunk: Edgerunners \(Season 2\)/ }),
    ).toBeVisible();
    expect(
      within(main).queryByRole("link", { name: /Cyberpunk 2077/ }),
    ).not.toBeInTheDocument();
  });

  it("exibe os 30 exercícios quando nenhum filtro está ativo", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getAllByRole("link")).toHaveLength(30);
    expect(screen.getAllByText("12 lacunas", { exact: false }).length).toBeGreaterThan(0);
    expect(screen.queryByText(/~\d+ min/)).not.toBeInTheDocument();
    expect(screen.queryByText("Novo")).not.toBeInTheDocument();
  });

  it("filtra os exercícios do mundo real pelo slug compartilhável", () => {
    render(
      <MemoryRouter initialEntries={["/?categoria=mundo-real"]}>
        <HomePage />
      </MemoryRouter>,
    );

    const main = screen.getByRole("main");
    expect(
      within(main).getByRole("link", { name: /Brain Rot and Digital Habits/ }),
    ).toBeVisible();
    expect(
      within(main).getByRole("link", { name: /The Many Cultures of China/ }),
    ).toBeVisible();
    expect(
      within(main).queryByRole("link", { name: /Cyberpunk 2077/ }),
    ).not.toBeInTheDocument();
  });

  it("mostra a retomada e o progresso parcial salvos", () => {
    window.localStorage.setItem(
      "english-reading-app:progress",
      JSON.stringify({
        completedExerciseIds: [],
        answersByExercise: {
          "death-stranding-b2": {
            "paragraph-0-blank-1": "dangerous",
            "paragraph-1-blank-1": "terrain",
          },
        },
        lastExerciseId: "death-stranding-b2",
      }),
    );

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("region", { name: "Em andamento" })).toHaveTextContent(
      "Death Stranding",
    );
    expect(screen.getAllByText("2 de 14 lacunas")).toHaveLength(2);
  });

  it("não mostra a retomada sem respostas, mesmo com uma última história antiga", () => {
    window.localStorage.setItem(
      "english-reading-app:progress",
      JSON.stringify({
        completedExerciseIds: [],
        answersByExercise: {},
        lastExerciseId: "minecraft-a2",
      }),
    );

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole("region", { name: "Em andamento" }),
    ).not.toBeInTheDocument();
  });

  it("busca por tag e mantém a consulta na URL", () => {
    render(
      <MemoryRouter initialEntries={["/?q=Saúde"]}>
        <HomePage />
        <SearchSnapshot />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText("Buscar histórias")).toHaveValue("Saúde");
    expect(screen.getAllByText("Saúde")).toHaveLength(3);
    expect(screen.getByLabelText("Filtros na URL")).toHaveTextContent("?q=Saúde");
    expect(screen.queryByRole("link", { name: /Minecraft/ })).not.toBeInTheDocument();
  });

  it("mantém filtros vazios clicáveis e permite limpar a combinação", () => {
    render(
      <MemoryRouter initialEntries={["/?nivel=A&q=sem-resultados"]}>
        <HomePage />
        <SearchSnapshot />
      </MemoryRouter>,
    );

    const categoryButton = screen.getByRole("button", { name: /Jogos 0/ });
    expect(categoryButton).toBeEnabled();
    fireEvent.click(categoryButton);
    expect(screen.getByText("Nenhuma história encontrada com esses filtros.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByLabelText("Filtros na URL")).toBeEmptyDOMElement();
    expect(screen.getAllByRole("link")).toHaveLength(30);
  });

  it("permite navegar e aplicar filtros pelo teclado", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HomePage />
        <SearchSnapshot />
      </MemoryRouter>,
    );

    const search = screen.getByRole("searchbox", { name: "Buscar histórias" });
    search.focus();
    await user.tab();

    const allLevels = screen.getByRole("button", { name: "Todos 30" });
    expect(allLevels).toHaveFocus();
    await user.tab();
    const beginnerFilter = screen.getByRole("button", {
      name: /A1–A2 · iniciante/,
    });
    expect(beginnerFilter).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(beginnerFilter).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Filtros na URL")).toHaveTextContent(
      "?nivel=A",
    );
  });
});
