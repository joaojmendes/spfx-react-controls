// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { SPPermission } from "@microsoft/sp-page-context";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SecurityTrimmedControl } from "./SecurityTrimmedControl";
import { PermissionLevel } from "./ISecurityTrimmedControlProps";
import {
  buildSecurityTrimmedPermissionUrl,
  checkSecurityTrimmedPermissions,
} from "./securityTrimmedControlUtils";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const WEB_URL = "https://contoso.sharepoint.com/sites/operations";

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function createMask(...permissions: SPPermission[]): SPPermission {
  const value = permissions.reduce(
    (mask, permission) => ({
      High: mask.High | permission.value.High,
      Low: mask.Low | permission.value.Low,
    }),
    { High: 0, Low: 0 },
  );
  return new SPPermission(value);
}

interface IFakeContextOptions {
  webPermissions?: SPPermission;
  listPermissions?: SPPermission;
  status?: number;
  payload?: unknown;
}

function createContext({
  webPermissions = createMask(SPPermission.viewPages),
  listPermissions,
  status = 200,
  payload = {
    EffectiveBasePermissions: SPPermission.editListItems.value,
  },
}: IFakeContextOptions = {}): {
  context: BaseComponentContext;
  get: ReturnType<typeof vi.fn>;
} {
  const get = vi.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    statusText: status >= 200 && status < 300 ? "OK" : "Forbidden",
    json: async () => payload,
  }));
  const context = {
    pageContext: {
      web: {
        absoluteUrl: WEB_URL,
        permissions: webPermissions,
      },
      list: listPermissions ? { permissions: listPermissions } : undefined,
    },
    spHttpClient: { get },
  } as unknown as BaseComponentContext;

  return { context, get };
}

async function flush(): Promise<void> {
  await React.act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);

  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>{element}</FluentProvider>,
    );
  });
  await flush();

  return host;
}

async function clickButton(text: string): Promise<void> {
  const button = Array.from(
    document.body.querySelectorAll<HTMLButtonElement>("button"),
  ).find((candidate) => candidate.textContent?.trim() === text);
  if (!button) throw new Error(`Button "${text}" not found`);

  await React.act(async () => {
    button.click();
  });
  await flush();
}

describe("SecurityTrimmedControl", () => {
  it("renders protected content when every current web permission is present", async () => {
    const { context } = createContext({
      webPermissions: createMask(
        SPPermission.viewPages,
        SPPermission.addListItems,
      ),
    });

    const host = await mount(
      <SecurityTrimmedControl
        context={context}
        level={PermissionLevel.currentWeb}
        permissions={[SPPermission.viewPages, SPPermission.addListItems]}
      >
        Protected content
      </SecurityTrimmedControl>,
    );

    expect(host.textContent).toContain("Protected content");
  });

  it("renders the denied content when permissions do not match", async () => {
    const { context } = createContext();
    const host = await mount(
      <SecurityTrimmedControl
        context={context}
        level={PermissionLevel.currentWeb}
        permissions={[SPPermission.manageWeb]}
        noPermissionsControl={<span>Read only</span>}
      >
        Protected content
      </SecurityTrimmedControl>,
    );

    expect(host.textContent).toContain("Read only");
    expect(host.textContent).not.toContain("Protected content");
  });

  it("supports matching any requested permission", async () => {
    const { context } = createContext();
    const host = await mount(
      <SecurityTrimmedControl
        context={context}
        level={PermissionLevel.currentWeb}
        permissions={[SPPermission.viewPages, SPPermission.manageWeb]}
        permissionMatchMode="any"
      >
        At least one permission
      </SecurityTrimmedControl>,
    );

    expect(host.textContent).toContain("At least one permission");
  });

  it("uses current list permissions and reports a missing list", async () => {
    const { context } = createContext();
    const host = await mount(
      <SecurityTrimmedControl
        context={context}
        level={PermissionLevel.currentList}
        permissions={[SPPermission.viewListItems]}
      >
        List content
      </SecurityTrimmedControl>,
    );

    expect(host.querySelector('[role="alert"]')).toBeTruthy();
    expect(host.textContent).toContain(
      "The current page is not associated with a SharePoint list.",
    );
  });

  it("loads and evaluates remote list item permissions", async () => {
    const { context, get } = createContext({
      payload: {
        EffectiveBasePermissions: SPPermission.editListItems.value,
      },
    });

    const hasPermissions = await checkSecurityTrimmedPermissions({
      context,
      level: PermissionLevel.remoteListItem,
      remoteSiteUrl: WEB_URL,
      relativeLibOrListUrl: "/sites/operations/Lists/Projects",
      itemId: 42,
      permissions: [SPPermission.editListItems],
    });

    expect(hasPermissions).toBe(true);
    expect(get).toHaveBeenCalledTimes(1);
    const requestUrl = get.mock.calls[0][0] as string;
    expect(requestUrl).toContain(
      "/GetList('%2Fsites%2Foperations%2FLists%2FProjects')/Items(42)",
    );
    expect(requestUrl).toContain("/EffectiveBasePermissions");
  });

  it("treats inaccessible remote targets as denied", async () => {
    const { context } = createContext({ status: 403 });
    const host = await mount(
      <SecurityTrimmedControl
        context={context}
        level={PermissionLevel.remoteWeb}
        remoteSiteUrl={WEB_URL}
        permissions={[SPPermission.viewPages]}
        noPermissionsControl={<span>Access denied</span>}
      >
        Remote content
      </SecurityTrimmedControl>,
    );

    expect(host.textContent).toContain("Access denied");
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });

  it("supports a custom checker without an SPFx context", async () => {
    const checkPermissions = vi.fn(async () => true);
    const host = await mount(
      <SecurityTrimmedControl
        level={PermissionLevel.currentWeb}
        permissions={[SPPermission.viewPages]}
        checkPermissions={checkPermissions}
      >
        Custom check
      </SecurityTrimmedControl>,
    );

    expect(host.textContent).toContain("Custom check");
    expect(checkPermissions).toHaveBeenCalledWith(
      expect.objectContaining({
        level: PermissionLevel.currentWeb,
        permissions: [SPPermission.viewPages],
      }),
    );
  });

  it("can retry a failed permission check", async () => {
    const checkPermissions = vi
      .fn()
      .mockRejectedValueOnce(new Error("Temporary failure"))
      .mockResolvedValueOnce(true);
    const host = await mount(
      <SecurityTrimmedControl
        level={PermissionLevel.currentWeb}
        permissions={[SPPermission.viewPages]}
        checkPermissions={checkPermissions}
      >
        Retried content
      </SecurityTrimmedControl>,
    );

    expect(host.textContent).toContain("Temporary failure");

    await clickButton("Retry");

    expect(checkPermissions).toHaveBeenCalledTimes(2);
    expect(host.textContent).toContain("Retried content");
  });

  it("ignores an older check that finishes after the target changes", async () => {
    const pending = new Map<number, (value: boolean) => void>();
    const checkPermissions = vi.fn(
      async (options: { itemId?: number }): Promise<boolean> =>
        new Promise<boolean>((resolve) => {
          pending.set(options.itemId ?? 0, resolve);
        }),
    );
    const permissions = [SPPermission.viewListItems];
    const host = await mount(
      <SecurityTrimmedControl
        level={PermissionLevel.remoteListItem}
        remoteSiteUrl={WEB_URL}
        relativeLibOrListUrl="/sites/operations/Lists/Projects"
        itemId={1}
        permissions={permissions}
        checkPermissions={checkPermissions}
        noPermissionsControl={<span>Denied</span>}
      >
        Protected target
      </SecurityTrimmedControl>,
    );

    await React.act(async () => {
      root?.render(
        <FluentProvider theme={webLightTheme}>
          <SecurityTrimmedControl
            level={PermissionLevel.remoteListItem}
            remoteSiteUrl={WEB_URL}
            relativeLibOrListUrl="/sites/operations/Lists/Projects"
            itemId={2}
            permissions={permissions}
            checkPermissions={checkPermissions}
            noPermissionsControl={<span>Denied</span>}
          >
            Protected target
          </SecurityTrimmedControl>
        </FluentProvider>,
      );
    });

    await React.act(async () => {
      pending.get(2)?.(false);
    });
    await flush();
    expect(host.textContent).toContain("Denied");

    await React.act(async () => {
      pending.get(1)?.(true);
    });
    await flush();
    expect(host.textContent).toContain("Denied");
    expect(host.textContent).not.toContain("Protected target");
  });

  it("builds a relative folder permission endpoint", () => {
    const url = buildSecurityTrimmedPermissionUrl({
      level: PermissionLevel.remoteFolder,
      remoteSiteUrl: WEB_URL,
      relativeLibOrListUrl: "/sites/operations/Shared Documents",
      folderPath: "Finance/Forecasts",
      permissions: [SPPermission.viewListItems],
    });

    expect(url).toContain(
      "/GetFolderByServerRelativeUrl('%2Fsites%2Foperations%2FShared%20Documents%2FFinance%2FForecasts')",
    );
  });
});

