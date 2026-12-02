// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListPicker } from "./ListPicker";
import type { IListPickerOption } from "./IListPickerOption";
import type { IListPickerPage, IListPickerPageItem } from "./IListPickerPage";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function list(id: string, baseTemplate = 100): IListPickerPageItem {
  return { id, title: `List ${id}`, baseTemplate, itemCount: 3 };
}

function page(ids: string[], hasMore: boolean, consumedHits = ids.length): IListPickerPage {
  return { lists: ids.map((id) => list(id)), hasMore, consumedHits };
}

type LoadLists = (searchText: string, skip: number, top: number) => Promise<IListPickerPage>;

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return host;
}

function getInput(host: HTMLElement): HTMLInputElement {
  const input = host.querySelector<HTMLInputElement>("input");
  if (!input) throw new Error("TagPicker input was not rendered");
  return input;
}

/** The TagPicker listbox is rendered in a portal on `document.body`. */
function getListbox(): HTMLElement {
  const listbox = document.querySelector<HTMLElement>('[role="listbox"]');
  if (!listbox) throw new Error("TagPicker listbox was not rendered");
  return listbox;
}

function bodyText(): string {
  return document.body.textContent ?? "";
}

async function openPicker(host: HTMLElement): Promise<void> {
  const input = getInput(host);
  await React.act(async () => {
    input.focus();
    input.click();
  });
}

async function typeSearch(host: HTMLElement, value: string): Promise<void> {
  const input = getInput(host);
  await React.act(async () => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
}

function findOption(text: string): HTMLElement | undefined {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find((element) =>
    element.textContent?.includes(text),
  );
}

describe("ListPicker", () => {
  it("does not fetch on mount", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    await mount(<ListPicker loadLists={loadLists} />);

    expect(loadLists).not.toHaveBeenCalled();
  });

  it("loads and renders the first page when the picker is opened", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a", "b"], true));
    const host = await mount(<ListPicker loadLists={loadLists} />);

    await openPicker(host);

    expect(loadLists).toHaveBeenCalledWith("", 0, 25);
    expect(bodyText()).toContain("List a");
    expect(bodyText()).toContain("List b");
  });

  it("does not duplicate the request when the picker is reopened", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const host = await mount(<ListPicker loadLists={loadLists} />);

    await openPicker(host);
    await openPicker(host);
    await openPicker(host);

    expect(loadLists).toHaveBeenCalledTimes(1);
  });

  it("renders the loading message while the first page is in flight", async () => {
    let resolveFirst: ((value: IListPickerPage) => void) | undefined;
    const loadLists = vi.fn<LoadLists>().mockImplementation(
      () =>
        new Promise<IListPickerPage>((resolve) => {
          resolveFirst = resolve;
        }),
    );
    const host = await mount(
      <ListPicker loadLists={loadLists} loadingMessage="Loading lists" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Loading lists");

    await React.act(async () => {
      resolveFirst?.(page(["a"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    expect(bodyText()).toContain("List a");
  });

  it("renders the empty state when no lists are returned", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page([], false));
    const host = await mount(
      <ListPicker loadLists={loadLists} noResultsMessage="No lists found" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("No lists found");
  });

  it("renders the error state and retries the request", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockRejectedValueOnce(new Error("rest down"))
      .mockResolvedValueOnce(page(["a"], false));
    const host = await mount(
      <ListPicker loadLists={loadLists} errorMessage="Lists failed" retryMessage="Try again" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Lists failed");

    const retry = Array.from(document.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Try again"),
    );
    expect(retry).toBeDefined();

    await React.act(async () => retry?.click());
    expect(bodyText()).toContain("List a");
  });

  it("loads the next page when the list is scrolled to the bottom", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const host = await mount(<ListPicker loadLists={loadLists} />);

    await openPicker(host);
    expect(bodyText()).toContain("List a");

    const listbox = getListbox();
    await React.act(async () => {
      Object.defineProperty(listbox, "scrollTop", { value: 500, configurable: true });
      Object.defineProperty(listbox, "scrollHeight", { value: 600, configurable: true });
      Object.defineProperty(listbox, "clientHeight", { value: 200, configurable: true });
      listbox.dispatchEvent(new Event("scroll", { bubbles: true }));
    });

    expect(loadLists).toHaveBeenNthCalledWith(2, "", 1, 25);
    expect(bodyText()).toContain("List b");
  });

  it("stops requesting pages once the service is exhausted", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const host = await mount(<ListPicker loadLists={loadLists} />);

    await openPicker(host);
    const listbox = getListbox();

    const scrollToBottom = async (): Promise<void> => {
      await React.act(async () => {
        Object.defineProperty(listbox, "scrollTop", { value: 500, configurable: true });
        Object.defineProperty(listbox, "scrollHeight", { value: 600, configurable: true });
        Object.defineProperty(listbox, "clientHeight", { value: 200, configurable: true });
        listbox.dispatchEvent(new Event("scroll", { bubbles: true }));
      });
    };

    await scrollToBottom();
    await scrollToBottom();
    await scrollToBottom();

    expect(loadLists).toHaveBeenCalledTimes(2);
  });

  it("de-duplicates lists that appear on more than one page", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["b", "c"], false));
    const host = await mount(<ListPicker loadLists={loadLists} />);

    await openPicker(host);
    const listbox = getListbox();
    await React.act(async () => {
      Object.defineProperty(listbox, "scrollTop", { value: 500, configurable: true });
      Object.defineProperty(listbox, "scrollHeight", { value: 600, configurable: true });
      Object.defineProperty(listbox, "clientHeight", { value: 200, configurable: true });
      listbox.dispatchEvent(new Event("scroll", { bubbles: true }));
    });

    const rendered = Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]'),
    ).filter((element) => element.textContent?.includes("List b"));
    expect(rendered).toHaveLength(1);
  });

  it("searches server-side and resets pagination", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["docs"], false));
    const host = await mount(<ListPicker loadLists={loadLists} searchDebounceMs={0} />);

    await openPicker(host);
    await typeSearch(host, "docs");

    expect(loadLists).toHaveBeenLastCalledWith("docs", 0, 25);
    expect(bodyText()).toContain("List docs");
  });

  it("restores discovery when the search is cleared", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], false))
      .mockResolvedValueOnce(page(["docs"], false))
      .mockResolvedValueOnce(page(["a"], false));
    const host = await mount(<ListPicker loadLists={loadLists} searchDebounceMs={0} />);

    await openPicker(host);
    await typeSearch(host, "docs");
    await typeSearch(host, "");

    expect(loadLists).toHaveBeenLastCalledWith("", 0, 25);
  });

  it("keeps the selected list rendered across a search", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a", "b"], false))
      .mockResolvedValueOnce(page(["c"], false));
    const selected: IListPickerOption[] = [
      { value: "a", id: "a", text: "List a", title: "List a", baseTemplate: 100, isLibrary: false },
    ];
    const host = await mount(
      <ListPicker loadLists={loadLists} selectedOptions={selected} searchDebounceMs={0} />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("List a");

    await typeSearch(host, "marketing");

    expect(loadLists).toHaveBeenLastCalledWith("marketing", 0, 25);
    expect(bodyText()).toContain("List a");
  });

  it("reports the selected list id through onSelectionChanged", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a", "b"], false));
    const onSelectionChanged = vi.fn<(value: string | string[]) => void>();
    const host = await mount(
      <ListPicker loadLists={loadLists} onSelectionChanged={onSelectionChanged} />,
    );

    await openPicker(host);
    const option = findOption("List a");
    expect(option).toBeDefined();

    await React.act(async () => option?.click());

    expect(onSelectionChanged).toHaveBeenCalledTimes(1);
    expect(onSelectionChanged).toHaveBeenCalledWith("a");
  });

  it("reports an array of ids when multiSelect is enabled", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a", "b"], false));
    const onSelectionChanged = vi.fn<(value: string | string[]) => void>();
    const host = await mount(
      <ListPicker loadLists={loadLists} multiSelect onSelectionChanged={onSelectionChanged} />,
    );

    await openPicker(host);
    const first = findOption("List a");
    await React.act(async () => first?.click());

    expect(onSelectionChanged).toHaveBeenLastCalledWith(["a"]);
  });

  it("reports the resolved option objects through onSelectionChange", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const onSelectionChange = vi.fn<(options: IListPickerOption[]) => void>();
    const host = await mount(
      <ListPicker loadLists={loadLists} onSelectionChange={onSelectionChange} />,
    );

    await openPicker(host);
    const option = findOption("List a");
    await React.act(async () => option?.click());

    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    const [selected] = onSelectionChange.mock.calls[0];
    expect(selected).toHaveLength(1);
    expect(selected[0]).toMatchObject({
      id: "a",
      title: "List a",
      baseTemplate: 100,
      isLibrary: false,
    });
  });

  it("resolves a controlled selectedList id into a tag", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const host = await mount(<ListPicker loadLists={loadLists} selectedList="a" />);

    await openPicker(host);

    expect(bodyText()).toContain("List a");
  });

  it("renders the label when provided", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const host = await mount(<ListPicker loadLists={loadLists} label="Choose a list" />);

    expect(host.textContent).toContain("Choose a list");
  });

  it("prefers placeholder over the deprecated placeHolder", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const host = await mount(
      <ListPicker loadLists={loadLists} placeHolder="Old" placeholder="New" />,
    );

    expect(getInput(host).getAttribute("placeholder")).toBe("New");
  });

  it("falls back to the deprecated placeHolder", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const host = await mount(<ListPicker loadLists={loadLists} placeHolder="Old" />);

    expect(getInput(host).getAttribute("placeholder")).toBe("Old");
  });

  it("disables the input when disabled", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const host = await mount(<ListPicker loadLists={loadLists} disabled />);

    expect(getInput(host).disabled).toBe(true);
  });

  it("exposes accessible labels from ItemPicker", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const host = await mount(<ListPicker loadLists={loadLists} />);

    const input = getInput(host);
    expect(input.getAttribute("aria-label")).toBeTruthy();
    expect(input.getAttribute("placeholder")).toBeTruthy();
  });

  it("renders options as listbox options for keyboard navigation", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a", "b"], false));
    const host = await mount(<ListPicker loadLists={loadLists} />);

    await openPicker(host);

    const listbox = getListbox();
    expect(listbox.getAttribute("role")).toBe("listbox");
    const options = listbox.querySelectorAll('[role="option"]');
    expect(options.length).toBeGreaterThanOrEqual(2);
  });

  it("shows the item count as secondary text", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const host = await mount(<ListPicker loadLists={loadLists} />);

    await openPicker(host);

    expect(bodyText()).toContain("3 items");
  });
});
