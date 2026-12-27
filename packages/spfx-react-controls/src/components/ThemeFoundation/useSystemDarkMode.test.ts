import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { useSystemDarkMode } from "./useSystemDarkMode";

let container: HTMLDivElement;
let root: Root | null = null;

const flush = async (): Promise<void> => {
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

type Listener = (event: { matches: boolean }) => void;

const stubMatchMedia = (initialMatches: boolean): { listeners: Set<Listener>; setMatches: (matches: boolean) => void } => {
  const listeners = new Set<Listener>();
  const state = { matches: initialMatches };
  const setMatches = (matches: boolean): void => {
    state.matches = matches;
    for (const listener of listeners) listener({ matches });
  };
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: state.matches,
    media: query,
    addEventListener: (_: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
  }));
  return { listeners, setMatches };
};

const renderHook = async (): Promise<{ current: boolean; unmount: () => void }> => {
  const result = { current: false };
  const Probe: React.FC = () => {
    result.current = useSystemDarkMode();
    return null;
  };
  root = createRoot(container);
  await React.act(async () => root?.render(React.createElement(Probe)));
  await flush();
  return {
    get current() {
      return result.current;
    },
    unmount: () => {
      root?.unmount();
      root = null;
    },
  };
};

describe("useSystemDarkMode", () => {
  it("reflects the current OS preference", async () => {
    const media = stubMatchMedia(true);
    container = document.createElement("div");
    document.body.appendChild(container);
    const hook = await renderHook();
    expect(hook.current).toBe(true);
    hook.unmount();
    container.remove();
    expect(media.listeners.size).toBe(0);
  });

  it("updates when the OS preference changes and cleans up on unmount", async () => {
    const media = stubMatchMedia(false);
    container = document.createElement("div");
    document.body.appendChild(container);
    const hook = await renderHook();
    expect(hook.current).toBe(false);
    await React.act(async () => media.setMatches(true));
    expect(hook.current).toBe(true);
    hook.unmount();
    container.remove();
    expect(media.listeners.size).toBe(0);
    vi.unstubAllGlobals();
  });

  it("falls back to light when matchMedia is unavailable", async () => {
    vi.stubGlobal("matchMedia", undefined);
    container = document.createElement("div");
    document.body.appendChild(container);
    const hook = await renderHook();
    expect(hook.current).toBe(false);
    hook.unmount();
    container.remove();
    vi.unstubAllGlobals();
  });
});