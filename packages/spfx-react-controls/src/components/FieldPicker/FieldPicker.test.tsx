// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FieldPicker } from "./FieldPicker";
import type { IFieldPickerField, IFieldPickerPage, IFieldPickerPageItem } from "./IFieldPickerPage";
import type { IFieldPickerOption } from "./IFieldPickerOption";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function field(internalName: string, typeAsString = "Text"): IFieldPickerPageItem {
  return {
    id: `id-${internalName}`,
    internalName,
    title: `Field ${internalName}`,
    typeAsString,
    hidden: false,
    readOnly: false,
    group: "Custom Columns",
  };
}

function page(names: string[], hasMore: boolean, consumedHits = names.length): IFieldPickerPage {
  return { fields: names.map((name) => field(name)), hasMore, consumedHits };
}

type LoadFields = (searchText: string, skip: number, top: number) => Promise<IFieldPickerPage>;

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

async function scrollToBottom(): Promise<void> {
  const listbox = getListbox();
  await React.act(async () => {
    Object.defineProperty(listbox, "scrollTop", { value: 500, configurable: true });
    Object.defineProperty(listbox, "scrollHeight", { value: 600, configurable: true });
    Object.defineProperty(listbox, "clientHeight", { value: 200, configurable: true });
    listbox.dispatchEvent(new Event("scroll", { bubbles: true }));
  });
}

describe("FieldPicker", () => {
  it("does not fetch on mount", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    await mount(<FieldPicker loadFields={loadFields} />);

    expect(loadFields).not.toHaveBeenCalled();
  });

  it("loads and renders the first page when the picker is opened", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a", "b"], true));
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    await openPicker(host);

    expect(loadFields).toHaveBeenCalledWith("", 0, 25);
    expect(bodyText()).toContain("Field a");
    expect(bodyText()).toContain("Field b");
  });

  it("does not duplicate the request when the picker is reopened", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    await openPicker(host);
    await openPicker(host);
    await openPicker(host);

    expect(loadFields).toHaveBeenCalledTimes(1);
  });

  it("renders the loading message while the first page is in flight", async () => {
    let resolveFirst: ((value: IFieldPickerPage) => void) | undefined;
    const loadFields = vi.fn<LoadFields>().mockImplementation(
      () =>
        new Promise<IFieldPickerPage>((resolve) => {
          resolveFirst = resolve;
        }),
    );
    const host = await mount(
      <FieldPicker loadFields={loadFields} loadingMessage="Loading fields" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Loading fields");

    await React.act(async () => {
      resolveFirst?.(page(["a"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    expect(bodyText()).toContain("Field a");
  });

  it("renders the empty state when no fields are returned", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page([], false));
    const host = await mount(
      <FieldPicker loadFields={loadFields} noResultsMessage="No fields found" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("No fields found");
  });

  it("renders the error state and retries the request", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockRejectedValueOnce(new Error("rest down"))
      .mockResolvedValueOnce(page(["a"], false));
    const host = await mount(
      <FieldPicker loadFields={loadFields} errorMessage="Fields failed" retryMessage="Try again" />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Fields failed");

    const retry = Array.from(document.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Try again"),
    );
    expect(retry).toBeDefined();

    await React.act(async () => retry?.click());
    expect(bodyText()).toContain("Field a");
  });

  it("loads the next page when the list is scrolled to the bottom", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    await openPicker(host);
    expect(bodyText()).toContain("Field a");

    await scrollToBottom();

    expect(loadFields).toHaveBeenNthCalledWith(2, "", 1, 25);
    expect(bodyText()).toContain("Field b");
  });

  it("stops requesting pages once the service is exhausted", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    await openPicker(host);
    await scrollToBottom();
    await scrollToBottom();
    await scrollToBottom();

    expect(loadFields).toHaveBeenCalledTimes(2);
  });

  it("de-duplicates fields that appear on more than one page", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["b", "c"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    await openPicker(host);
    await scrollToBottom();

    const rendered = Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]'),
    ).filter((element) => element.textContent?.includes("Field b"));
    expect(rendered).toHaveLength(1);
  });

  it("searches server-side and resets pagination", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["due"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} searchDebounceMs={0} />);

    await openPicker(host);
    await typeSearch(host, "due");

    expect(loadFields).toHaveBeenLastCalledWith("due", 0, 25);
    expect(bodyText()).toContain("Field due");
  });

  it("restores discovery when the search is cleared", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a"], false))
      .mockResolvedValueOnce(page(["due"], false))
      .mockResolvedValueOnce(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} searchDebounceMs={0} />);

    await openPicker(host);
    await typeSearch(host, "due");
    await typeSearch(host, "");

    expect(loadFields).toHaveBeenLastCalledWith("", 0, 25);
  });

  it("keeps the selected field rendered across a search", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a", "b"], false))
      .mockResolvedValueOnce(page(["c"], false));
    const selected: IFieldPickerOption[] = [
      {
        value: "a",
        id: "id-a",
        internalName: "a",
        text: "Field a",
        title: "Field a",
        typeAsString: "Text",
        hidden: false,
        readOnly: false,
      },
    ];
    const host = await mount(
      <FieldPicker loadFields={loadFields} selectedOptions={selected} searchDebounceMs={0} />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Field a");

    await typeSearch(host, "marketing");

    expect(loadFields).toHaveBeenLastCalledWith("marketing", 0, 25);
    expect(bodyText()).toContain("Field a");
  });

  it("reports the selected field through onSelectionChanged", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a", "b"], false));
    const onSelectionChanged = vi.fn<(value: IFieldPickerField | IFieldPickerField[]) => void>();
    const host = await mount(
      <FieldPicker loadFields={loadFields} onSelectionChanged={onSelectionChanged} />,
    );

    await openPicker(host);
    const option = findOption("Field a");
    expect(option).toBeDefined();

    await React.act(async () => option?.click());

    expect(onSelectionChanged).toHaveBeenCalledTimes(1);
    expect(onSelectionChanged).toHaveBeenCalledWith(
      expect.objectContaining({ InternalName: "a", Title: "Field a", TypeAsString: "Text" }),
    );
  });

  it("reports an array of fields when multiSelect is enabled", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a", "b"], false));
    const onSelectionChanged = vi.fn<(value: IFieldPickerField | IFieldPickerField[]) => void>();
    const host = await mount(
      <FieldPicker loadFields={loadFields} multiSelect onSelectionChanged={onSelectionChanged} />,
    );

    await openPicker(host);
    const first = findOption("Field a");
    await React.act(async () => first?.click());

    expect(onSelectionChanged).toHaveBeenLastCalledWith([
      expect.objectContaining({ InternalName: "a" }),
    ]);
  });

  it("reports the resolved option objects through onSelectionChange", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const onSelectionChange = vi.fn<(options: IFieldPickerOption[]) => void>();
    const host = await mount(
      <FieldPicker loadFields={loadFields} onSelectionChange={onSelectionChange} />,
    );

    await openPicker(host);
    const option = findOption("Field a");
    await React.act(async () => option?.click());

    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    const [selected] = onSelectionChange.mock.calls[0];
    expect(selected).toHaveLength(1);
    expect(selected[0]).toMatchObject({
      id: "id-a",
      internalName: "a",
      title: "Field a",
      typeAsString: "Text",
      group: "Custom Columns",
    });
  });

  it("resolves a controlled selectedFields internal name into a tag", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} selectedFields="a" />);

    await openPicker(host);

    expect(bodyText()).toContain("Field a");
  });

  it("resolves a controlled selectedFields array into tags", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a", "b"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} selectedFields={["a", "b"]} />);

    await openPicker(host);

    expect(bodyText()).toContain("Field a");
    expect(bodyText()).toContain("Field b");
  });

  it("applies filterItems to the loaded fields", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a", "b"], false));
    const filterItems = vi.fn<(fields: IFieldPickerField[]) => IFieldPickerField[]>((fields) =>
      fields.filter((item) => item.InternalName === "b"),
    );
    const host = await mount(<FieldPicker loadFields={loadFields} filterItems={filterItems} />);

    await openPicker(host);

    expect(filterItems).toHaveBeenCalled();
    expect(bodyText()).toContain("Field b");
    expect(bodyText()).not.toContain("Field a");
  });

  it("renders the label when provided", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} label="Choose a field" />);

    expect(host.textContent).toContain("Choose a field");
  });

  it("prefers placeholder over the deprecated placeHolder", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(
      <FieldPicker loadFields={loadFields} placeHolder="Old" placeholder="New" />,
    );

    expect(getInput(host).getAttribute("placeholder")).toBe("New");
  });

  it("falls back to the deprecated placeHolder", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} placeHolder="Old" />);

    expect(getInput(host).getAttribute("placeholder")).toBe("Old");
  });

  it("disables the input when disabled", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} disabled />);

    expect(getInput(host).disabled).toBe(true);
  });

  it("exposes accessible labels from ItemPicker", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    const input = getInput(host);
    expect(input.getAttribute("aria-label")).toBeTruthy();
    expect(input.getAttribute("placeholder")).toBeTruthy();
  });

  it("renders options as listbox options for keyboard navigation", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a", "b"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    await openPicker(host);

    const listbox = getListbox();
    expect(listbox.getAttribute("role")).toBe("listbox");
    const options = listbox.querySelectorAll('[role="option"]');
    expect(options.length).toBeGreaterThanOrEqual(2);
  });

  it("shows the field type and group as secondary text", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    await openPicker(host);

    expect(bodyText()).toContain("Text · Custom Columns");
  });

  it("renders a type-specific icon for each field", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValue({ fields: [field("due", "DateTime")], hasMore: false, consumedHits: 1 });
    const host = await mount(<FieldPicker loadFields={loadFields} />);

    await openPicker(host);

    const option = findOption("Field due");
    expect(option?.querySelector("svg")).not.toBeNull();
  });

  it("renders a clear action when showBlankOption is enabled", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const onSelectionChanged = vi.fn<(value: IFieldPickerField | IFieldPickerField[]) => void>();
    const host = await mount(
      <FieldPicker
        loadFields={loadFields}
        showBlankOption
        selectedFields="a"
        onSelectionChanged={onSelectionChanged}
      />,
    );

    await openPicker(host);

    const clear = Array.from(document.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Clear selection"),
    );
    expect(clear).toBeDefined();

    await React.act(async () => clear?.click());

    expect(onSelectionChanged).toHaveBeenLastCalledWith(
      expect.objectContaining({ InternalName: "" }),
    );
  });

  it("does not render the clear action in multiSelect mode", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const host = await mount(<FieldPicker loadFields={loadFields} showBlankOption multiSelect />);

    expect(host.textContent).not.toContain("Clear selection");
  });
});
