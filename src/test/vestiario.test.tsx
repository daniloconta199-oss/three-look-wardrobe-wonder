import { act, cleanup, fireEvent, render as renderUi, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MenuPrincipal } from "@/components/MenuPrincipal";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { HAIRS, LOOKS, lookUrl, randomLook } from "@/lib/looks";
import { saveSelectedLook } from "@/lib/looks.functions";
import { Vestiario } from "@/components/Vestiario";

vi.mock("@/lib/looks.functions", () => ({ readSavedLook: vi.fn(async () => ({ lookId: "basic" })), saveSelectedLook: vi.fn(async ({ data }: { data: { lookId: string } }) => data) }));
const render = (ui: ReactElement) => renderUi(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>);
vi.mock("@/lib/menu-sound", () => ({ playMenuSound: vi.fn() }));
beforeEach(() => vi.useFakeTimers());
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Vestiário inicial", () => {
  it("abre a personagem e um closet sem roupas ao jogar", () => {
    render(<MenuPrincipal />);
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    expect(screen.getByRole("status", { name: "Entrando no vestiário" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Vestiário" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "JOGAR" })).toBeDisabled();
    act(() => { vi.advanceTimersByTime(2250); });
    expect(screen.getByRole("region", { name: "Vestiário" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toBeInTheDocument();
    expect(screen.getByText("Escolha um look em Roupas")).toBeInTheDocument();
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
    expect(screen.getByRole("status", { name: "Entrando no vestiário" })).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(2250); });
    expect(screen.getAllByRole("region", { name: "Vestiário" })).toHaveLength(1);
  });
});

describe("Seleção do closet", () => {
  function abrir() {
    render(<Vestiario som={false} onSom={() => {}} onVoltar={() => {}} />);
  }

  it.each(["Cabelos", "Roupas", "Sapatos", "Acessórios"])("seleciona somente %s e troca a grade", (nome) => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: nome }));
    for (const categoria of ["Cabelos", "Roupas", "Sapatos", "Acessórios"]) {
      expect(screen.getByRole("button", { name: categoria })).toHaveAttribute("aria-pressed", String(categoria === nome));
    }
    expect(screen.getByRole("group", { name: `Itens de ${nome}` }).querySelectorAll("button")).toHaveLength(nome === "Roupas" ? 3 : nome === "Cabelos" ? 5 : 6);
    if (nome !== "Cabelos") expect(screen.queryByRole("group", { name: "Itens de Cabelos" })).not.toBeInTheDocument();
  });

  it("marca um item por categoria e preserva a escolha ao trocar de aba", () => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Ondulado rosa" }));
    expect(screen.getByRole("button", { name: "Ondulado rosa" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Cacheado preto" }));
    expect(screen.getByRole("button", { name: "Ondulado rosa" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Cacheado preto" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Sapatos" }));
    fireEvent.click(screen.getByRole("button", { name: "Salto clássico" }));
    fireEvent.click(screen.getByRole("button", { name: "Cabelos" }));
    expect(screen.getByRole("button", { name: "Cacheado preto" })).toHaveAttribute("aria-pressed", "true");
  });
  it.each(HAIRS)("mostra a boneca correspondente a $nome", (hair) => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: hair.nome }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", hair.url);
    expect(screen.getByRole("button", { name: "Salvar look" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Sapatos" }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", hair.url);
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", lookUrl("basic"));
  });
});

describe("Looks enviados", () => {
  function abrir() { render(<Vestiario som={false} onSom={() => {}} onVoltar={() => {}} />); }
  it.each(LOOKS)("veste $nome e mantém a escolha ao trocar categoria", (look) => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Roupas" }));
    fireEvent.click(screen.getByRole("button", { name: look.nome }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", look.url);
    for (const item of LOOKS) expect(screen.getByRole("button", { name: item.nome })).toHaveAttribute("aria-pressed", String(item.id === look.id));
    fireEvent.click(screen.getByRole("button", { name: "Cabelos" }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", look.url);
    fireEvent.click(screen.getByRole("button", { name: "Roupas" }));
    expect(screen.getByRole("button", { name: look.nome })).toHaveAttribute("aria-pressed", "true");
  });
  it.each(LOOKS)("mantém $nome ao selecionar qualquer cabelo e trocar roupa", (look) => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Roupas" }));
    fireEvent.click(screen.getByRole("button", { name: look.nome }));
    for (const hair of HAIRS) {
      fireEvent.click(screen.getByRole("button", { name: "Cabelos" }));
      fireEvent.click(screen.getByRole("button", { name: hair.nome }));
      expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", hair.dressedUrl);
      expect(screen.getByTestId("roupa-sobreposta")).toHaveAttribute("src", look.overlay);
      fireEvent.click(screen.getByRole("button", { name: "Roupas" }));
      fireEvent.click(screen.getByRole("button", { name: look.nome }));
      expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("data-hair", hair.id);
      expect(screen.getByRole("button", { name: look.nome })).toHaveAttribute("aria-pressed", "true");
    }
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.queryByTestId("roupa-sobreposta")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("data-hair", "");
  });
  it("Limpar restaura a roupa branca e desmarca os looks", () => {
    abrir(); fireEvent.click(screen.getByRole("button", { name: "Roupas" }));
    fireEvent.click(screen.getByRole("button", { name: "Look floral" }));
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", lookUrl("basic"));
    for (const look of LOOKS) expect(screen.getByRole("button", { name: look.nome })).toHaveAttribute("aria-pressed", "false");
  });
  it("Aleatório veste um look da grade", () => {
    const spy = vi.spyOn(Math, "random").mockReturnValue(.5);
    abrir(); fireEvent.click(screen.getByRole("button", { name: "Aleatório" }));
    expect(screen.getByRole("img", { name: "Personagem no vestiário" })).toHaveAttribute("src", lookUrl("night"));
    spy.mockRestore();
  });
  it("o sorteio pode alcançar todos os três looks", () => {
    expect([randomLook(0), randomLook(.5), randomLook(.99)]).toEqual(["floral", "night", "lilac"]);
  });
  it("Salvar envia somente o look vestido", async () => {
    abrir(); fireEvent.click(screen.getByRole("button", { name: "Roupas" }));
    fireEvent.click(screen.getByRole("button", { name: "Look lilás" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar look" }));
    await act(async () => {});
    expect(saveSelectedLook).toHaveBeenCalledWith(expect.objectContaining({ data: { lookId: "lilac" } }));
  });
});
