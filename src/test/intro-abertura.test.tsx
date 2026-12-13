import { act, fireEvent, render } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Route } from "@/routes/index";

const Abertura = Route.options.component as ComponentType;

function splashEl() {
  return document.querySelector(".splash") as HTMLElement;
}

describe("Tela de abertura", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", () => 0);
    vi.stubGlobal("cancelAnimationFrame", () => 0);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("ignora toques e só sai da foto depois de 4 segundos", () => {
    render(<Abertura />);

    const splash = splashEl();
    expect(splash).toBeInTheDocument();
    expect(splash.classList.contains("splash-sai")).toBe(false);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.click(splash);
    fireEvent.click(splash);
    expect(splash.classList.contains("splash-sai")).toBe(false);

    act(() => {
      vi.advanceTimersByTime(2900);
    });
    fireEvent.click(splash);
    expect(splash.classList.contains("splash-sai")).toBe(false);

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(splash.classList.contains("splash-sai")).toBe(true);
  });
});
