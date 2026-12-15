import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MenuPrincipal } from "@/components/MenuPrincipal";

vi.mock("@/lib/menu-sound", () => ({ playMenuSound: vi.fn() }));

describe("Entrada fashion", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it("mantém a mesma transição ao trocar de cena e bloqueia toques até terminar", () => {
    render(<MenuPrincipal />);
    const jogar = screen.getByRole("button", { name: "JOGAR" });
    fireEvent.click(jogar);
    const passagem = screen.getByTestId("fashion-passagem");
    expect(jogar).toBeDisabled();
    fireEvent.click(jogar);
    act(() => { vi.advanceTimersByTime(599); });
    expect(screen.queryByRole("region", { name: "Vestiário" })).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole("region", { name: "Vestiário" })).toBeInTheDocument();
    expect(screen.getByTestId("fashion-passagem")).toBe(passagem);
    const voltar = screen.getByRole("button", { name: "Voltar ao menu" });
    expect(voltar).toBeDisabled();
    fireEvent.click(voltar);
    act(() => { vi.advanceTimersByTime(649); });
    expect(voltar).toBeDisabled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.queryByTestId("fashion-passagem")).not.toBeInTheDocument();
    expect(voltar).toBeEnabled();
    fireEvent.click(voltar);
    expect(screen.getByRole("button", { name: "JOGAR" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    act(() => { vi.advanceTimersByTime(1250); });
    expect(screen.getByRole("button", { name: "Voltar ao menu" })).toBeEnabled();
  });
});