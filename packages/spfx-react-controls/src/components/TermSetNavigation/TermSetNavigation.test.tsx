// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  ITaxonomyPickerPage,
  ITaxonomyPickerPageItem,
} from "../TaxonomyPicker";
import { TermSetNavigation } from "./TermSetNavigation";
import type {
  ITermSetNavigationAction,
  TermSetNavigationTerm,
} from "./ITermSetNavigationProps";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const TERM_SET_ID = "8ed8c9ea-7052-4c1d-a4d7-b9c10bffea6f";
const OFFICES_ID = "10000000-0000-0000-0000-000000000001";
const RESOURCES_ID = "10000000-0000-0000-0000-000000000002";
const LISBON_ID = "10000000-0000-0000-0000-000000000003";

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const term = (
  id: string,
  name: string,
  pathSegments: string[],
  childrenCount?: number,
): ITaxonomyPickerPageItem => ({
  id,
  name,
  path: pathSegments.join("|"),
  pathSegments,
  childrenCount,
});

const page = (terms: ITaxonomyPickerPageItem[]): ITaxonomyPickerPage => ({
  terms,
  hasMore: false,
  consumedHits: terms.length,
});

type LoadTerms = (
  termSetId: string,
  parentTermId: string | undefined,
  skip: number,
  top: number,
) => Promise<ITaxonomyPickerPage>;

const createLoader = (): ReturnType<typeof vi.fn<LoadTerms>> =>
  vi.fn<LoadTerms>().mockImplementation(async (_set, parentTermId) => {
    if (parentTermId === OFFICES_ID) {
      return page([term(LISBON_ID, "Lisboa", ["Offices", "Lisboa"], 0)]);
    }
    return page([
      term(OFFICES_ID, "Offices", ["Offices"], 1),
      term(RESOURCES_ID, "Human Resources", ["Human Resources"], 0),
    ]);
  });

async function flush(): Promise<void> {
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  await flush();
  return host;
}

async function click(element: HTMLElement | null): Promise<void> {
  if (!element) throw new Error("Element not found");
  await React.act(async () => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  });
}

function rowByText(host: HTMLElement, text: string): HTMLElement {
  const row = Array.from(
    host.querySelectorAll<HTMLElement>('[role="treeitem"]'),
  ).find((candidate) => candidate.querySelector("[title]")?.textContent === text);
  if (!row) throw new Error(`Row "${text}" not found`);
  return row;
}

function rowContent(row: HTMLElement): HTMLElement {
  const content = row.querySelector<HTMLElement>("[data-tree-row]");
  if (!content) throw new Error("Row content not found");
  return content;
}

describe("TermSetNavigation", () => {
  it("loads and renders a navigation-only tree without checkboxes", async () => {
    const loadTerms = createLoader();
    const host = await mount(
      <TermSetNavigation termSetId={TERM_SET_ID} label="Navigation" loadTerms={loadTerms} />,
    );

    expect(host.textContent).toContain("Navigation");
    expect(rowByText(host, "Offices")).toBeTruthy();
    expect(rowByText(host, "Human Resources")).toBeTruthy();
    expect(host.querySelector('input[type="checkbox"]')).toBeNull();
    expect(loadTerms).toHaveBeenCalledWith(TERM_SET_ID, undefined, 0, 25);
  });

  it("returns the selected term when a row is selected", async () => {
    const onSelected = vi.fn<(term: TermSetNavigationTerm) => void>();
    const host = await mount(
      <TermSetNavigation
        termSetId={TERM_SET_ID}
        loadTerms={createLoader()}
        onSelected={onSelected}
      />,
    );

    await click(rowContent(rowByText(host, "Offices")));

    expect(onSelected).toHaveBeenCalledWith({
      key: OFFICES_ID,
      id: OFFICES_ID,
      name: "Offices",
      path: "Offices",
      termSetId: TERM_SET_ID,
      childrenCount: 1,
      isDeprecated: undefined,
      isAvailableForTagging: undefined,
      lastModifiedDateTime: undefined,
      labels: undefined,
    });
    expect(rowByText(host, "Offices").getAttribute("aria-selected")).toBe("true");
  });

  it("honours a controlled selected term", async () => {
    const host = await mount(
      <TermSetNavigation
        termSetId={TERM_SET_ID}
        selectedTermId={RESOURCES_ID}
        loadTerms={createLoader()}
      />,
    );

    expect(rowByText(host, "Human Resources").getAttribute("aria-selected")).toBe(
      "true",
    );
  });

  it("loads children only when a branch expands", async () => {
    const loadTerms = createLoader();
    const host = await mount(
      <TermSetNavigation termSetId={TERM_SET_ID} loadTerms={loadTerms} />,
    );

    const toggle = rowByText(host, "Offices").querySelector<HTMLButtonElement>(
      'button[aria-expanded]',
    );
    await click(toggle);
    await flush();

    expect(loadTerms).toHaveBeenLastCalledWith(
      TERM_SET_ID,
      OFFICES_ID,
      0,
      25,
    );
    expect(rowByText(host, "Lisboa")).toBeTruthy();
  });

  it("runs a context action for its term without selecting the row", async () => {
    const onSelected = vi.fn();
    const onSelectedTermAction = vi.fn();
    const actions: ITermSetNavigationAction[] = [
      { key: "add", text: "Add", iconProps: { iconName: "add" } },
      { key: "remove", text: "Remove", iconProps: { iconName: "delete" } },
    ];
    const host = await mount(
      <TermSetNavigation
        termSetId={TERM_SET_ID}
        loadTerms={createLoader()}
        showContextMenu
        contextMenuItems={actions}
        onSelected={onSelected}
        onSelectedTermAction={onSelectedTermAction}
      />,
    );

    const actionButton = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Term actions: Offices"]',
    );
    await click(actionButton);
    await click(
      Array.from(document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
        (item) => item.textContent === "Add",
      ) ?? null,
    );

    expect(onSelectedTermAction).toHaveBeenCalledWith(
      expect.objectContaining({ id: OFFICES_ID, name: "Offices" }),
      "add",
    );
    expect(onSelected).not.toHaveBeenCalled();
  });

  it("renders a custom context-menu aria label", async () => {
    const host = await mount(
      <TermSetNavigation
        termSetId={TERM_SET_ID}
        loadTerms={createLoader()}
        showContextMenu
        contextMenuItems={[{ key: "edit", text: "Edit" }]}
        contextMenuAriaLabel="Ações do termo"
        onSelectedTermAction={() => undefined}
      />,
    );

    expect(
      host.querySelector('button[aria-label="Ações do termo: Offices"]'),
    ).not.toBeNull();
  });

  it("shows a loading state while the root page is pending", async () => {
    const loadTerms = vi
      .fn<LoadTerms>()
      .mockImplementation(
        () =>
          new Promise<ITaxonomyPickerPage>(() => {
            return undefined;
          }),
      );
    const host = await mount(
      <TermSetNavigation
        termSetId={TERM_SET_ID}
        loadTerms={loadTerms}
        loadingMessage="Loading term set"
      />,
    );

    expect(host.textContent).toContain("Loading term set");
    expect(host.textContent).not.toContain("No terms found");
  });

  it("shows the request error and retries the root page", async () => {
    const loadTerms = vi
      .fn<LoadTerms>()
      .mockRejectedValueOnce(new Error("REST failed"))
      .mockResolvedValueOnce(page([term(OFFICES_ID, "Offices", ["Offices"], 0)]));
    const host = await mount(
      <TermSetNavigation termSetId={TERM_SET_ID} loadTerms={loadTerms} />,
    );

    expect(host.textContent).toContain("Unable to load terms. Please try again.");

    const retry = Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find(
      (button) => button.textContent === "Retry",
    );
    await click(retry ?? null);
    await flush();

    expect(rowByText(host, "Offices")).toBeTruthy();
  });
});
