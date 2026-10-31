import { fireEvent, render, screen, within } from "@testing-library/react";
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
    expect(screen.queryByText(/~\d+ min/)).not.toBeInTheDocument();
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
});
