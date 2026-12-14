import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MenuPrincipal } from "@/components/MenuPrincipal";
import { Vestiario } from "@/components/Vestiario";
import personagem from "@/assets/glam-personagem.png.asset.json";

vi.mock("@/lib/menu-sound", () => ({ playMenuSound: vi.fn() }));
beforeEach(() => vi.useFakeTimers());
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

const cards = () => Array.from({ length: 6 }, (_, index) => screen.getByRole("button", { name: `Look ${index + 1}: em breve` }));

function abrir() {
  render(<Vestiario som={false} onSom={() => {}} onVoltar={() => {}} />);
}

describe("Vestiário inicial", () => {
  it("abre a personagem completa e o painel Meus Looks sem as abas antigas", () => {
    render(<MenuPrincipal />);
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    expect(screen.getByRole("status", { name: "Entrando no vestiário" })).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(2250); });

    expect(screen.getByRole("region", { name: "Vestiário" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", personagem.url);
    expect(screen.getByRole("complementary", { name: "Meus Looks" })).toBeInTheDocument();
    expect(cards()).toHaveLength(6);
    expect(screen.getAllByText("Em breve")).toHaveLength(6);
    for (const aba of ["Cabelos", "Roupas", "Sapatos", "Acessórios"]) {
      expect(screen.queryByRole("button", { name: aba })).not.toBeInTheDocument();
    }
    expect(screen.queryByTestId("roupa-sobreposta")).not.toBeInTheDocument();
    for (const name of ["Aleatório", "Limpar", "Salvar look"]) {
      expect(screen.getByRole("button", { name })).toBeEnabled();
    }
  });

  it("volta ao menu preservando o som escolhido", () => {
    render(<MenuPrincipal />);
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    act(() => { vi.advanceTimersByTime(2250); });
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
    act(() => { vi.advanceTimersByTime(1799); });
    expect(screen.queryByRole("region", { name: "Vestiário" })).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getAllByRole("region", { name: "Vestiário" })).toHaveLength(1);
    const voltar = screen.getByRole("button", { name: "Voltar ao menu" });
    expect(voltar).toBeDisabled();
    fireEvent.click(voltar);
    expect(screen.queryByRole("button", { name: "JOGAR" })).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(450); });
    expect(voltar).toBeEnabled();
    fireEvent.click(voltar);
    expect(screen.getByRole("button", { name: "JOGAR" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    act(() => { vi.advanceTimersByTime(2250); });
    expect(screen.getAllByRole("region", { name: "Vestiário" })).toHaveLength(1);
  });
});

describe("Cards Meus Looks", () => {
  it("marca somente um card por vez", () => {
    abrir();
    const [primeiro, segundo, terceiro] = cards();
    for (const card of cards()) expect(card).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(primeiro!);
    expect(primeiro).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Card 1 selecionado");
    fireEvent.click(segundo!);
    expect(primeiro).toHaveAttribute("aria-pressed", "false");
    expect(segundo).toHaveAttribute("aria-pressed", "true");
    expect(terceiro).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(terceiro!);
    expect(segundo).toHaveAttribute("aria-pressed", "false");
    expect(terceiro).toHaveAttribute("aria-pressed", "true");
    expect(cards().filter((card) => card.getAttribute("aria-pressed") === "true")).toHaveLength(1);
  });

  it("Aleatório seleciona um card e Limpar desmarca todos", () => {
    vi.spyOn(Math, "random").mockReturnValue(.99);
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Aleatório" }));
    expect(cards()[5]).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Um card foi sorteado para você");
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    for (const card of cards()) expect(card).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toHaveTextContent("Seleção limpa");
  });

  it("Salvar look informa que o recurso chega com os novos looks", () => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Salvar look" }));
    expect(screen.getByRole("status")).toHaveTextContent("Escolha um card primeiro");
    fireEvent.click(cards()[0]!);
    fireEvent.click(screen.getByRole("button", { name: "Salvar look" }));
    expect(screen.getByRole("status")).toHaveTextContent("Salvar chega junto com os novos looks");
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", personagem.url);
  });
});
