import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MenuPrincipal } from "@/components/MenuPrincipal";

vi.mock("@/lib/menu-sound", () => ({ playMenuSound: vi.fn() }));

describe("Entrada fashion", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it("mostra a imagem e 100% antes de abrir; bloqueia duplicação e permite reentrada", () => {
    render(<MenuPrincipal />);
    fireEvent.load(screen.getByTestId("preload-camarim"));
    const jogar = screen.getByRole("button", { name: "JOGAR" });
    fireEvent.click(jogar);
    expect(jogar).toBeDisabled();
    fireEvent.click(jogar);
    act(() => { vi.advanceTimersByTime(650); });
    expect(screen.getByRole("img", { name: "Camarim Glam Studio" })).toBeInTheDocument();
    const barra = screen.getByRole("progressbar", { name: "Preparação do camarim" });
    expect(barra).toHaveAttribute("aria-valuenow", "0");
    act(() => { vi.advanceTimersByTime(750); });
    expect(barra).toHaveAttribute("aria-valuenow", "50");
    act(() => { vi.advanceTimersByTime(750); });
    expect(barra).toHaveAttribute("aria-valuenow", "100");
    expect(screen.queryByRole("region", { name: "Vestiário" })).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(250); });
    expect(screen.queryByTestId("fashion-passagem")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao menu" }));
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    act(() => { vi.advanceTimersByTime(650); });
    expect(screen.getByRole("progressbar", { name: "Preparação do camarim" })).toHaveAttribute("aria-valuenow", "0");
  });

  it("espera a imagem e permite prosseguir se o carregamento falhar", () => {
    render(<MenuPrincipal />);
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    act(() => { vi.advanceTimersByTime(650); });
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByRole("progressbar", { name: "Preparação do camarim" })).toHaveAttribute("aria-valuenow", "0");
    expect(screen.queryByRole("region", { name: "Vestiário" })).not.toBeInTheDocument();
    fireEvent.error(screen.getByTestId("preload-camarim"));
    act(() => { vi.advanceTimersByTime(1500); });
    act(() => { vi.advanceTimersByTime(250); });
    expect(screen.getByRole("region", { name: "Vestiário" })).toBeInTheDocument();
  });
});
