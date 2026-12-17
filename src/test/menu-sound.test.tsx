import { act, cleanup, fireEvent, render as renderUi, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { MenuPrincipal } from "@/components/MenuPrincipal";
import { playMenuSound } from "@/lib/menu-sound";

vi.mock("@/lib/looks.functions", () => ({ readSavedLook: vi.fn(async () => ({ lookId: "basic" })), saveSelectedLook: vi.fn() }));
const render = (ui: ReactElement) => renderUi(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);
vi.mock("@/lib/menu-sound", () => ({ playMenuSound: vi.fn() }));

describe("Menu click sounds", () => {
  beforeEach(() => { vi.clearAllMocks(); vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it("plays the fashion effect on Jogar and menu actions", () => {
    render(<MenuPrincipal />);
    fireEvent.click(screen.getByRole("button", { name: "Configurações" }));
    expect(playMenuSound).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    fireEvent.click(screen.getByRole("button", { name: "Continuar com o Google" }));
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    expect(playMenuSound).toHaveBeenLastCalledWith(true);
    expect(playMenuSound).toHaveBeenCalledTimes(4);
  });

  it("mutes clicks with Som off and restores them when enabled", () => {
    render(<MenuPrincipal />);
    fireEvent.click(screen.getByRole("button", { name: "Configurações" }));
    fireEvent.click(screen.getByRole("switch", { name: "Som" }));
    expect(playMenuSound).toHaveBeenLastCalledWith(false);
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    fireEvent.click(screen.getByRole("button", { name: "JOGAR" }));
    expect(playMenuSound).toHaveBeenLastCalledWith(false);
    fireEvent.load(screen.getByTestId("preload-camarim"));
    act(() => { vi.advanceTimersByTime(650); });
    act(() => { vi.advanceTimersByTime(1500); });
    act(() => { vi.advanceTimersByTime(250); });
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Configurações" }));
    fireEvent.click(screen.getByRole("switch", { name: "Som" }));
    expect(playMenuSound).toHaveBeenLastCalledWith(true);
  });

  it("does not play for the background or disable effects with Música", () => {
    const { container } = render(<MenuPrincipal />);
    const background = container.querySelector(".menu-fundo");
    if (!background) throw new Error("Missing menu");
    fireEvent.click(background);
    expect(playMenuSound).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Configurações" }));
    fireEvent.click(screen.getByRole("switch", { name: "Música" }));
    expect(playMenuSound).toHaveBeenLastCalledWith(true);
  });
});