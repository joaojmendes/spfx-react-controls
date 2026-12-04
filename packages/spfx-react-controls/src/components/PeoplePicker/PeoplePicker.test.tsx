// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PeoplePicker } from "./PeoplePicker";
import type { IPeoplePickerOption } from "./IPeoplePickerOption";
import type { IPeopleSearchPage, IPeopleSearchPageItem } from "./IPeopleSearchPage";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function person(id: string): IPeopleSearchPageItem {
  return {
    id,
    displayName: `Person ${id}`,
    mail: `${id}@contoso.com`,
    jobTitle: `Role ${id}`,
    department: `Dept ${id}`,
  };
}

function page(ids: string[], hasMore = false): IPeopleSearchPage {
  return { people: ids.map(person), hasMore, consumedHits: ids.length };
}

type SearchPeople = (
  query: string,
  from: number,
  size: number,
) => Promise<IPeopleSearchPage>;

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>{element}</FluentProvider>,
    );
  });
  return host;
}

function inputOf(host: HTMLElement): HTMLInputElement {
  const input = host.querySelector<HTMLInputElement>("input");
  if (!input) throw new Error("People picker input not found");
  return input;
}

async function openPicker(host: HTMLElement): Promise<void> {
  const input = inputOf(host);
  await React.act(async () => {
    input.focus();
    input.click();
  });
}

function bodyText(): string {
  return document.body.textContent ?? "";
}

describe("PeoplePicker", () => {
  it("does not call Graph on mount", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValue(page(["a"], false));
    await mount(<PeoplePicker searchPeople={searchPeople} />);

    expect(searchPeople).not.toHaveBeenCalled();
  });

  it("loads and renders the first page when opened", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValue(page(["a", "b"], true));
    const host = await mount(<PeoplePicker searchPeople={searchPeople} />);

    await openPicker(host);

    expect(searchPeople).toHaveBeenCalledWith("", 0, 25);
    expect(bodyText()).toContain("Person a");
    expect(bodyText()).toContain("Person b");
  });

  it("returns the selected person metadata", async () => {
    const searchPeople = vi.fn<SearchPeople>().mockResolvedValue(page(["a"]));
    const onSelectionChange = vi.fn<(options: IPeoplePickerOption[]) => void>();
    const host = await mount(
      <PeoplePicker
        searchPeople={searchPeople}
        onSelectionChange={onSelectionChange}
      />,
    );

    await openPicker(host);
    const option = Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]'),
    ).find((candidate) => candidate.textContent?.includes("Person a"));

    await React.act(async () => option?.click());

    expect(onSelectionChange).toHaveBeenCalledWith([
      expect.objectContaining({
        id: "a",
        value: "a",
        displayName: "Person a",
        mail: "a@contoso.com",
        jobTitle: "Role a",
        department: "Dept a",
      }),
    ]);
  });

  it("renders the empty state when no people are returned", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValue(page([], false));
    const host = await mount(
      <PeoplePicker
        searchPeople={searchPeople}
        noResultsMessage="No people found"
      />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("No people found");
  });

  it("shows an error and retries the request", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockRejectedValueOnce(new Error("graph down"))
      .mockResolvedValueOnce(page(["a"], false));
    const host = await mount(
      <PeoplePicker
        searchPeople={searchPeople}
        errorMessage="People failed"
        retryMessage="Try again"
      />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("People failed");

    const retry = Array.from(
      document.querySelectorAll<HTMLButtonElement>("button"),
    ).find((button) => button.textContent?.includes("Try again"));
    await React.act(async () => retry?.click());

    expect(searchPeople).toHaveBeenCalledTimes(2);
    expect(bodyText()).toContain("Person a");
  });

  it("loads the next page when the list is scrolled to the bottom", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const host = await mount(
      <PeoplePicker searchPeople={searchPeople} searchDebounceMs={0} />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Person a");

    const list = document.querySelector<HTMLElement>('[role="listbox"]');
    if (!list) throw new Error("People picker listbox not found");

    await React.act(async () => {
      Object.defineProperty(list, "scrollTop", { value: 500, configurable: true });
      Object.defineProperty(list, "scrollHeight", { value: 600, configurable: true });
      Object.defineProperty(list, "clientHeight", { value: 200, configurable: true });
      list.dispatchEvent(new Event("scroll", { bubbles: true }));
    });

    expect(searchPeople).toHaveBeenNthCalledWith(2, "", 1, 25);
    expect(bodyText()).toContain("Person b");
  });

  it("renders a required label and supports multi selection", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValue(page(["a", "b"], false));
    const host = await mount(
      <PeoplePicker
        label="Project people"
        required
        multiSelect
        maxSelectedOptions={2}
        searchPeople={searchPeople}
      />,
    );

    expect(host.textContent).toContain("Project people *");
    await openPicker(host);
    expect(bodyText()).toContain("Person a");
    expect(bodyText()).toContain("Person b");
  });
});
