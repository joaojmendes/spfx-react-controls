// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { IThemeConfiguration } from "../../ThemeFoundation/IThemeConfiguration";
import { createInMemoryThemeStorageProvider } from "./inMemoryThemeStorageProvider";
import { useThemeStorage } from "./useThemeStorage";
import type { IUseThemeStorageResult } from "./IUseThemeStorageResult";

const baseDocument: IThemeConfiguration = {
  schemaVersion: 1,
  applicationId: "hook-app",
  selection: { source: "preset", themeId: "ocean", appearance: "light" },
  customThemes: [],
  allowPersonalAppearance: false,
};

const key = { applicationId: "hook-app" };

let container: HTMLDivElement;
let root: Root | null = null;
let latest: IUseThemeStorageResult | undefined;

// One stable provider instance per test (the hook memoizes on it, so
// recreating it per render would loop the load effect).
let provider: ReturnType<typeof createInMemoryThemeStorageProvider>;

const Probe: React.FC<{ applicationId?: string }> = ({ applicationId = "hook-app" }) => {
  latest = useThemeStorage({ provider, key: { applicationId } });
  return null;
};

const flush = async (): Promise<void> => {
  for (let i = 0; i < 4; i += 1) {
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
};

const render = async (applicationId = "hook-app"): Promise<void> => {
  provider = createInMemoryThemeStorageProvider({ documents: {} });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await React.act(async () => {
    root!.render(<Probe applicationId={applicationId} />);
  });
  await flush();
};

const cleanup = async (): Promise<void> => {
  if (root !== null) {
    await React.act(async () => root!.unmount());
    root = null;
  }
  container?.remove();
  latest = undefined;
};

describe("useThemeStorage", () => {
  it("reports absent for a missing document without error", async () => {
    await render();
    expect(latest!.isLoading).toBe(false);
    expect(latest!.configuration).toBeUndefined();
    expect(latest!.error).toBeUndefined();
    expect(latest!.capabilities?.canEdit).toBe(true);
    await cleanup();
  });

  it("saves through create then conditional save, advancing the revision", async () => {
    await render();
    // Both saves inside one act so the second sees the revision committed
    // by the first (the save callback identity updates on re-render).
    const revisions = await React.act(async () => {
      const first = await latest!.save({ ...baseDocument, allowPersonalAppearance: true });
      const second = await latest!.save({
        ...baseDocument,
        selection: { source: "default", appearance: "dark" },
      });
      return [first.revision?.revision, second.revision?.revision] as const;
    });
    await flush();
    expect(revisions[0]).toBe("r1");
    expect(revisions[1]).toBe("r2");
    expect(latest!.revision).toBe("r2");
    expect(latest!.configuration?.selection).toEqual({ source: "default", appearance: "dark" });
    await cleanup();
  });

  it("surfaces conflict on a stale revision and keeps the stored state", async () => {
    await render();
    await React.act(async () => latest!.save(baseDocument));
    await flush();

    // A second, independent client sharing the same provider store: it
    // loads r1, saves (bumping to r2), leaving the first hook stale.
    const externalProvider = provider;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    let external: IUseThemeStorageResult | undefined;
    const External: React.FC = () => {
      external = useThemeStorage({ provider: externalProvider, key });
      return null;
    };
    await React.act(async () => root!.render(<External />));
    await flush();
    // External client saves, bumping the revision to r2.
    await React.act(async () => external!.save({ ...baseDocument, allowPersonalAppearance: true }));
    await flush();

    // The first hook still holds r1; its next save must conflict.
    const stale = await React.act(async () => latest!.save({ ...baseDocument, selection: { source: "default", appearance: "dark" } }));
    await flush();
    expect(stale.error?.code).toBe("conflict");
    expect(latest!.error?.code).toBe("conflict");
    // Stored document untouched by the stale write.
    const reread = await externalProvider.load(key);
    expect(reread.revision?.document.allowPersonalAppearance).toBe(true);
    expect(reread.revision?.document.selection).toEqual(baseDocument.selection);
    await cleanup();
  });

  it("reload re-reads configuration and clears the error", async () => {
    await render();
    await React.act(async () => latest!.save(baseDocument));
    await flush();
    expect(latest!.configuration).toBeDefined();
    await React.act(async () => latest!.reload());
    await flush();
    expect(latest!.revision).toBe("r1");
    expect(latest!.error).toBeUndefined();
    await cleanup();
  });

  it("stays idle without a provider", async () => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    let idle: IUseThemeStorageResult | undefined;
    const Idle: React.FC = () => {
      idle = useThemeStorage({ key });
      return null;
    };
    await React.act(async () => root!.render(<Idle />));
    await flush();
    expect(idle!.isLoading).toBe(false);
    const result = await React.act(async () => idle!.save(baseDocument));
    expect(result.error?.code).toBe("unsupportedVersion");
    await cleanup();
  });
});