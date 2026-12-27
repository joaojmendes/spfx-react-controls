import { describe, expect, it } from "vitest";
import type { IThemeConfiguration } from "../../ThemeFoundation/IThemeConfiguration";
import { createInMemoryThemeStorageProvider } from "./inMemoryThemeStorageProvider";

const document: IThemeConfiguration = {
  schemaVersion: 1,
  applicationId: "spike-app",
  selection: { source: "preset", themeId: "ocean", appearance: "light" },
  customThemes: [],
  allowPersonalAppearance: false,
};

const key = { applicationId: "spike-app" };

describe("createInMemoryThemeStorageProvider", () => {
  it("reports absent only for a confirmed-missing document", async () => {
    const provider = createInMemoryThemeStorageProvider();
    const result = await provider.load(key);
    expect(result.absent).toBe(true);
    expect(result.error).toBeUndefined();
    expect(result.revision).toBeUndefined();
  });

  it("creates, loads and conditionally saves with monotonic revisions", async () => {
    const provider = createInMemoryThemeStorageProvider();
    const created = await provider.create(key, document);
    expect(created.revision?.revision).toBe("r1");

    const loaded = await provider.load(key);
    expect(loaded.revision?.document).toEqual(document);
    expect(loaded.revision?.revision).toBe("r1");

    const saved = await provider.save(key, { ...document, allowPersonalAppearance: true }, "r1");
    expect(saved.revision?.revision).toBe("r2");
    expect(provider.getRevision("spike-app")).toBe("r2");

    const reloaded = await provider.load(key);
    expect(reloaded.revision?.document.allowPersonalAppearance).toBe(true);
  });

  it("create is create-if-absent and never overwrites", async () => {
    const provider = createInMemoryThemeStorageProvider();
    await provider.create(key, document);
    const second = await provider.create(
      key,
      { ...document, allowPersonalAppearance: true },
    );
    expect(second.error?.code).toBe("conflict");
    expect(second.error?.status).toBe(409);
    const loaded = await provider.load(key);
    expect(loaded.revision?.document.allowPersonalAppearance).toBe(false);
  });

  it("rejects a stale save with conflict and leaves the stored document intact", async () => {
    const provider = createInMemoryThemeStorageProvider();
    await provider.create(key, document);

    // Two independent clients load the same revision (A and B).
    const a = await provider.load(key);
    const b = await provider.load(key);

    const aSave = await provider.save(key, { ...document, allowPersonalAppearance: true }, a.revision!.revision);
    expect(aSave.revision?.revision).toBe("r2");

    const bSave = await provider.save(key, { ...document, selection: { source: "default", appearance: "dark" } }, b.revision!.revision);
    expect(bSave.error?.code).toBe("conflict");
    expect(bSave.error?.status).toBe(412);

    // A's content remains; B's stale write did not land.
    const stored = await provider.load(key);
    expect(stored.revision?.document.allowPersonalAppearance).toBe(true);
    expect(stored.revision?.document.selection).toEqual(document.selection);
  });

  it("save on a missing document is notFound, not absent", async () => {
    const provider = createInMemoryThemeStorageProvider();
    const result = await provider.save(key, document, "r1");
    expect(result.error?.code).toBe("notFound");
    expect(result.absent).toBeUndefined();
  });

  it("rejects invalid documents with invalidDocument", async () => {
    const provider = createInMemoryThemeStorageProvider();
    const broken = { ...document, schemaVersion: 99 } as unknown as IThemeConfiguration;
    const created = await provider.create(key, broken);
    expect(created.error?.code).toBe("invalidDocument");
    expect((await provider.load(key)).absent).toBe(true);
  });

  it("maps missing rights to forbidden", async () => {
    const provider = createInMemoryThemeStorageProvider({
      capabilities: { canRead: false, canEdit: false, canCreate: false },
      documents: { "spike-app": document },
    });
    expect((await provider.load(key)).error?.code).toBe("forbidden");
    expect((await provider.create(key, document)).error?.code).toBe("forbidden");
    expect((await provider.save(key, document, "r1")).error?.code).toBe("forbidden");
    const caps = await provider.getCapabilities(key);
    expect(caps.canRead).toBe(false);
    expect(caps.canEdit).toBe(false);
  });

  it("simulates throttled and unavailable failures once each", async () => {
    const provider = createInMemoryThemeStorageProvider({
      failures: { load: 1, save: 1 },
      documents: { "spike-app": document },
    });
    expect((await provider.load(key)).error?.code).toBe("unavailable");
    expect((await provider.load(key)).revision?.revision).toBe("r1");
    expect((await provider.save(key, document, "r1")).error?.code).toBe("throttled");
    expect((await provider.save(key, document, "r1")).revision?.revision).toBe("r2");
  });

  it("never throws and isolates documents by applicationId", async () => {
    const provider = createInMemoryThemeStorageProvider();
    await provider.create({ applicationId: "other-app" }, { ...document, applicationId: "other-app" });
    const mine = await provider.load(key);
    expect(mine.absent).toBe(true);
  });
});