// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SitePicker } from "./SitePicker";
import type { ISitePickerOption } from "./ISitePickerOption";
import type { ISiteSearchPage, ISiteSearchPageItem } from "./ISiteSearchPage";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function site(id: string): ISiteSearchPageItem {
  return {
    id,
    displayName: `Site ${id}`,
    webUrl: `https://contoso.sharepoint.com/sites/${id}`,
    description: `Description ${id}`,
  };
}

function page(ids: string[], hasMore: boolean): ISiteSearchPage {
  return { sites: ids.map(site), hasMore, consumedHits: ids.length };
}

type SearchSites = (query: string, from: number, size: number) => Promise<ISiteSearchPage>;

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
  const list = document.querySelector<HTMLElement>('[role="listbox"]');
  if (!list) throw new Error("TagPicker listbox was not rendered");
  return list;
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

describe("SitePicker", () => {
  it("does not call Graph on mount", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a"], false));
    await mount(<SitePicker searchSites={searchSites} />);

    expect(searchSites).not.toHaveBeenCalled();
  });

  it("loads and renders the first page when the picker is opened", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a", "b"], true));
    const host = await mount(<SitePicker searchSites={searchSites} />);

    await openPicker(host);

    expect(searchSites).toHaveBeenCalledWith("", 0, 25);
    expect(bodyText()).toContain("Site a");
    expect(bodyText()).toContain("Site b");
  });

  it("does not duplicate the request when the picker is reopened", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a"], false));
    const host = await mount(<SitePicker searchSites={searchSites} />);

    await openPicker(host);
    await openPicker(host);
    await openPicker(host);

    expect(searchSites).toHaveBeenCalledTimes(1);
  });

  it("renders the loading message while the first page is in flight", async () => {
    let resolveFirst: ((value: ISiteSearchPage) => void) | undefined;
    const searchSites = vi.fn<SearchSites>().mockImplementation(
      () =>
        new Promise<ISiteSearchPage>((resolve) => {
          resolveFirst = resolve;
        }),
    );
    const host = await mount(
      <SitePicker searchSites={searchSites} loadingMessage="Loading sites" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Loading sites");

    await React.act(async () => {
      resolveFirst?.(page(["a"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    expect(bodyText()).toContain("Site a");
  });

  it("renders the empty state when no sites are returned", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page([], false));
    const host = await mount(
      <SitePicker searchSites={searchSites} noResultsMessage="No sites found" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("No sites found");
  });

  it("renders the error state and retries the request", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockRejectedValueOnce(new Error("graph down"))
      .mockResolvedValueOnce(page(["a"], false));
    const host = await mount(
      <SitePicker searchSites={searchSites} errorMessage="Sites failed" retryMessage="Try again" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Sites failed");

    const retry = Array.from(document.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Try again"),
    );
    expect(retry).toBeDefined();

    await React.act(async () => retry?.click());
    expect(bodyText()).toContain("Site a");
  });

  it("keeps the selected sites rendered across a search", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(page(["a", "b"], false))
      .mockResolvedValueOnce(page(["c"], false));
    const selected: ISitePickerOption[] = [
      {
        value: "a",
        id: "a",
        text: "Site a",
        displayName: "Site a",
        webUrl: "https://contoso.sharepoint.com/sites/a",
      },
    ];
    const host = await mount(
      <SitePicker searchSites={searchSites} selectedOptions={selected} searchDebounceMs={0} />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Site a");

    const input = getInput(host);
    await React.act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, "marketing");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    expect(searchSites).toHaveBeenLastCalledWith("marketing", 0, 25);
    expect(bodyText()).toContain("Site a");
  });

  it("reports the selected site through onSelectionChange", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a", "b"], false));
    const onSelectionChange = vi.fn<(options: ISitePickerOption[]) => void>();
    const host = await mount(
      <SitePicker searchSites={searchSites} onSelectionChange={onSelectionChange} />,
    );

    await openPicker(host);

    const option = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find(
      (element) => element.textContent?.includes("Site a"),
    );
    expect(option).toBeDefined();

    await React.act(async () => option?.click());

    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    const [selected] = onSelectionChange.mock.calls[0];
    expect(selected).toHaveLength(1);
    expect(selected[0]).toMatchObject({
      id: "a",
      displayName: "Site a",
      webUrl: "https://contoso.sharepoint.com/sites/a",
    });
  });

  it("exposes accessible labels from ItemPicker", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a"], false));
    const host = await mount(<SitePicker searchSites={searchSites} />);

    const input = getInput(host);
    expect(input.getAttribute("aria-label")).toBeTruthy();
    expect(input.getAttribute("placeholder")).toBeTruthy();
  });

  it("loads the next page when the list is scrolled to the bottom", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const host = await mount(<SitePicker searchSites={searchSites} />);

    await openPicker(host);
    expect(bodyText()).toContain("Site a");

    const list = getListbox();

    await React.act(async () => {
      Object.defineProperty(list, "scrollTop", { value: 500, configurable: true });
      Object.defineProperty(list, "scrollHeight", { value: 600, configurable: true });
      Object.defineProperty(list, "clientHeight", { value: 200, configurable: true });
      list?.dispatchEvent(new Event("scroll", { bubbles: true }));
    });

    expect(searchSites).toHaveBeenNthCalledWith(2, "", 1, 25);
    expect(bodyText()).toContain("Site b");
  });
});
