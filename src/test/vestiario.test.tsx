import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MenuPrincipal } from "@/components/MenuPrincipal";
import { Vestiario } from "@/components/Vestiario";
import { LOOKS, LOOK_STORAGE_KEY, lookUrl, randomLook } from "@/lib/looks";

vi.mock("@/lib/menu-sound", () => ({ playMenuSound: vi.fn() }));
beforeEach(() => { vi.useFakeTimers(); window.localStorage.clear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); window.localStorage.clear(); });

const cards = () => LOOKS.map((look) => screen.getByRole("button", { name: look.nome }));

function concluirEntrada() {
  fireEvent.load(screen.getByTestId("preload-camarim"));
  act(() => { vi.advanceTimersByTime(650); });
  act(() => { vi.advanceTimersByTime(1500); });
  act(() => { vi.advanceTimersByTime(250); });
}

function abrir() {
  render(<Vestiario som={false} onSom={() => {}} onVoltar={() => {}} />);
}

describe("Vestiário inicial", () => {
  it("abre a personagem básica e três looks sem as abas antigas", () => {
    render(<MenuPrincipal />);
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    concluirEntrada();

    expect(screen.getByRole("region", { name: "Vestiário" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", lookUrl("basic"));
    expect(screen.getByRole("complementary", { name: "Meus Looks" })).toBeInTheDocument();
    expect(cards()).toHaveLength(3);
    expect(screen.queryByText("Em breve")).not.toBeInTheDocument();
    expect(screen.queryByText(/Card \d selecionado/)).not.toBeInTheDocument();
    for (const aba of ["Cabelos", "Roupas", "Sapatos", "Acessórios"]) {
      expect(screen.queryByRole("button", { name: aba })).not.toBeInTheDocument();
    }
    for (const name of ["Aleatório", "Limpar", "Salvar look"]) {
      expect(screen.getByRole("button", { name })).toBeEnabled();
    }
  });

  it("volta ao menu preservando o som escolhido", () => {
    render(<MenuPrincipal />);
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    concluirEntrada();
    fireEvent.click(screen.getByRole("button", { name: "Som do vestiário" }));
    expect(screen.getByRole("button", { name: "Som do vestiário" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Configurações" }));
    expect(screen.getByRole("switch", { name: "Som" })).toHaveAttribute("aria-checked", "false");
  });

  it("ignora toques repetidos e só libera controles após a chegada automática", () => {
    render(<MenuPrincipal />);
    const jogar = screen.getByRole("button", { name: "JOGAR" });
    fireEvent.click(jogar);
    fireEvent.click(jogar);
    fireEvent.click(screen.getByRole("button", { name: "Configurações" }));
    expect(screen.queryByRole("button", { name: "OK" })).not.toBeInTheDocument();
    concluirEntrada();
    expect(screen.getAllByRole("region", { name: "Vestiário" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao menu" }));
    expect(screen.getByRole("button", { name: "JOGAR" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    concluirEntrada();
    expect(screen.getAllByRole("region", { name: "Vestiário" })).toHaveLength(1);
  });
});

describe("Looks completos", () => {
  it.each(["Sapato", "Bolsa", "Coroa"])("mostra Em breve em %s sem alterar o look nem os três cards", (categoria) => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Look 2" }));
    fireEvent.click(screen.getByRole("button", { name: categoria, exact: true }));
    expect(screen.getByRole("status")).toHaveTextContent(`${categoria}: Em breve`);
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("data-look", "night");
    expect(cards()).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Looks", exact: true }));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
  it("mantém Começar sem função mesmo após escolher um look", () => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Look 3" }));
    const comecar = screen.getByRole("button", { name: "COMEÇAR" });
    expect(comecar).toBeDisabled();
    fireEvent.click(comecar);
    expect(screen.getByRole("region", { name: "Vestiário" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", LOOKS[2]!.url);
  });

  it.each(LOOKS)("veste $nome imediatamente e marca somente seu card", (look) => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: look.nome }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", look.url);
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("data-look", look.id);
    expect(screen.getByRole("button", { name: look.nome })).toHaveAttribute("aria-pressed", "true");
    expect(cards().filter((card) => card.getAttribute("aria-pressed") === "true")).toHaveLength(1);
  });

  it("Aleatório veste um dos três looks", () => {
    vi.spyOn(Math, "random").mockReturnValue(.99);
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Aleatório" }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", LOOKS[2]!.url);
    expect(screen.getByRole("button", { name: "Look 3" })).toHaveAttribute("aria-pressed", "true");
    expect([randomLook(0), randomLook(.5), randomLook(.99)]).toEqual(["floral", "night", "lilac"]);
  });

  it("Salvar guarda o look e o recupera ao fechar e reabrir", () => {
    const first = render(<Vestiario som={false} onSom={() => {}} onVoltar={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Look 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar look" }));
    expect(window.localStorage.getItem(LOOK_STORAGE_KEY)).toBe("night");
    expect(screen.getByRole("status")).toHaveTextContent("Look salvo!");
    first.unmount();

    abrir();
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", LOOKS[1]!.url);
    expect(screen.getByRole("button", { name: "Look 2" })).toHaveAttribute("aria-pressed", "true");
  });

  it("Limpar restaura a roupa branca e remove o look salvo", () => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Look 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar look" }));
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", lookUrl("basic"));
    expect(window.localStorage.getItem(LOOK_STORAGE_KEY)).toBeNull();
    for (const card of cards()) expect(card).toHaveAttribute("aria-pressed", "false");
  });

  it("ignora um valor salvo que não corresponde a um look", () => {
    window.localStorage.setItem(LOOK_STORAGE_KEY, "valor-invalido");
    abrir();
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", lookUrl("basic"));
  });
});
