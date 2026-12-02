// @vitest-environment happy-dom

import * as React from "react";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FieldCollectionData } from "./FieldCollectionData";
import {
  FieldCollectionDataFieldType,
  type IFieldCollectionDataField,
} from "./IFieldCollectionDataProps";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

interface IServiceItem {
  name: string;
  owner: string;
  category: string;
  active: boolean;
  documentationUrl: string;
}

let root: Root | undefined;

const fields: IFieldCollectionDataField<IServiceItem>[] = [
  {
    id: "name",
    label: "Name",
    type: FieldCollectionDataFieldType.Text,
    required: true,
  },
  {
    id: "owner",
    label: "Owner",
    type: FieldCollectionDataFieldType.Text,
  },
  {
    id: "category",
    label: "Category",
    type: FieldCollectionDataFieldType.Select,
    options: [
      { key: "platform", text: "Platform" },
      { key: "security", text: "Security" },
    ],
  },
  {
    id: "active",
    label: "Active",
    type: FieldCollectionDataFieldType.Boolean,
  },
  {
    id: "documentationUrl",
    label: "Documentation URL",
    type: FieldCollectionDataFieldType.Url,
  },
];

const item = (
  overrides: Partial<IServiceItem> = {},
): IServiceItem => ({
  name: "Identity",
  owner: "Adele Vance",
  category: "security",
  active: true,
  documentationUrl: "https://example.com/identity",
  ...overrides,
});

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

function button(label: string): HTMLButtonElement {
  const match = Array.from(
    document.querySelectorAll<HTMLButtonElement>("button"),
  ).find((candidate) => candidate.getAttribute("aria-label") === label ||
    candidate.textContent?.includes(label));
  if (!match) throw new Error(`Button "${label}" not found`);
  return match;
}

function input(label: string): HTMLInputElement {
  const match = document.querySelector<HTMLInputElement>(
    `[aria-label="${label}"]`,
  );
  if (!match) throw new Error(`Input "${label}" not found`);
  return match;
}

async function changeInput(target: HTMLInputElement, value: string): Promise<void> {
  await React.act(async () => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(target, value);
    target.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function pressKey(target: HTMLElement, code: string): Promise<void> {
  await React.act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

function mockTableRowRects(): void {
  const rowHeight = 40;
  const rowWidth = 600;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement): DOMRect {
      if (this.tagName === "TBODY") {
        return new DOMRect(0, 0, rowWidth, this.children.length * rowHeight);
      }
      const row = this.closest("tbody > tr");
      const rowIndex = row?.parentElement
        ? Array.from(row.parentElement.children).indexOf(row)
        : 0;
      return new DOMRect(0, rowIndex * rowHeight, rowWidth, rowHeight);
    },
  );
}

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("FieldCollectionData", () => {
  it("saves edited controlled items", async () => {
    const onChange = vi.fn<(items: IServiceItem[]) => void>();
    const host = await mount(
      <FieldCollectionData<IServiceItem>
        fields={fields}
        value={[item()]}
        presentation="inline"
        onChange={onChange}
      />,
    );

    await changeInput(input("Name, row 1"), "Platform Operations");
    await React.act(async () => button("Save").click());

    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ name: "Platform Operations" }),
    ]);
    expect(host.textContent).toContain("Name");
  });

  it("blocks invalid rows and preserves drafts when cancelled", async () => {
    const onChange = vi.fn<(items: IServiceItem[]) => void>();
    const onCancel = vi.fn();
    const host = await mount(
      <FieldCollectionData<IServiceItem>
        fields={fields}
        value={[item({ name: "", documentationUrl: "not-a-url" })]}
        presentation="inline"
        onChange={onChange}
        onCancel={onCancel}
      />,
    );

    await React.act(async () => button("Save").click());
    expect(onChange).not.toHaveBeenCalled();
    expect(host.textContent).toContain("This field is required.");
    expect(host.textContent).toContain("Enter an http or https URL.");

    await changeInput(input("Name, row 1"), "Restored");
    await changeInput(
      input("Documentation URL, row 1"),
      "https://example.com/restored",
    );
    await React.act(async () => button("Cancel").click());

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(input("Name, row 1").value).toBe("");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("adds, duplicates, and deletes rows", async () => {
    const onChange = vi.fn<(items: IServiceItem[]) => void>();
    await mount(
      <FieldCollectionData<IServiceItem>
        fields={fields}
        value={[item({ name: "First" }), item({ name: "Second" })]}
        presentation="inline"
        allowDuplicate
        onChange={onChange}
        createItem={() => item({ name: "Created" })}
      />,
    );

    await React.act(async () => button("Add item").click());
    expect(input("Name, row 3").value).toBe("Created");

    const duplicateButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        'button[aria-label="Duplicate item"]',
      ),
    );
    await React.act(async () => duplicateButtons[2]?.click());
    expect(input("Name, row 4").value).toBe("Created");
    const deleteButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        'button[aria-label="Delete item"]',
      ),
    );
    await React.act(async () => deleteButtons[0]?.click());
    await React.act(async () => button("Save").click());

    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ name: "Second" }),
      expect.objectContaining({ name: "Created" }),
      expect.objectContaining({ name: "Created" }),
    ]);
  });

  it("reorders rows by dragging with the keyboard", async () => {
    mockTableRowRects();
    const onChange = vi.fn<(items: IServiceItem[]) => void>();
    await mount(
      <FieldCollectionData<IServiceItem>
        fields={fields}
        value={[item({ name: "First" }), item({ name: "Second" })]}
        presentation="inline"
        allowReorder
        onChange={onChange}
      />,
    );

    const [firstHandle] = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        'button[aria-label="Drag to reorder"]',
      ),
    );
    if (!firstHandle) throw new Error("Drag handle not found");
    await pressKey(firstHandle, "Space");
    await pressKey(firstHandle, "ArrowDown");
    await pressKey(firstHandle, "Space");
    await React.act(async () => button("Save").click());

    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ name: "Second" }),
      expect.objectContaining({ name: "First" }),
    ]);
  });

  it("filters and pages editable rows", async () => {
    await mount(
      <FieldCollectionData<IServiceItem>
        fields={fields}
        value={[
          item({ name: "Alpha" }),
          item({ name: "Beta" }),
          item({ name: "Gamma" }),
        ]}
        presentation="inline"
        pageSize={1}
      />,
    );

    expect(input("Name, row 1").value).toBe("Alpha");
    await React.act(async () => button("Next page").click());
    expect(input("Name, row 2").value).toBe("Beta");

    const search =
      document.querySelector<HTMLInputElement>('input[type="search"]') ??
      document.querySelector<HTMLInputElement>('[role="searchbox"] input');
    if (!search) throw new Error("Search box not found");
    await changeInput(search, "Gamma");

    expect(input("Name, row 3").value).toBe("Gamma");
  });

  it("supports custom fields and async validation", async () => {
    interface ICustomItem {
      code: string;
    }
    const customFields: IFieldCollectionDataField<ICustomItem>[] = [
      {
        id: "code",
        label: "Code",
        type: FieldCollectionDataFieldType.Custom,
        required: true,
        renderEditor: ({ value, onChange }) => (
          <input
            aria-label="Custom code"
            value={String(value ?? "")}
            onChange={(event) => onChange(event.currentTarget.value)}
          />
        ),
        validate: async (value) =>
          value === "reserved" ? "That code is reserved." : undefined,
      },
    ];
    const onChange = vi.fn<(items: ICustomItem[]) => void>();
    await mount(
      <FieldCollectionData<ICustomItem>
        fields={customFields}
        value={[{ code: "" }]}
        presentation="inline"
        onChange={onChange}
      />,
    );

    await changeInput(input("Custom code"), "reserved");
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 250));
    });
    await React.act(async () => button("Save").click());

    expect(document.body.textContent).toContain("That code is reserved.");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("opens a drawer, commits on save, and closes", async () => {
    const onChange = vi.fn<(items: IServiceItem[]) => void>();
    await mount(
      <FieldCollectionData<IServiceItem>
        label="Services"
        panelHeader="Manage services"
        fields={fields}
        value={[item()]}
        onChange={onChange}
      />,
    );

    await React.act(async () => button("Manage collection").click());
    expect(document.body.textContent).toContain("Manage services");

    await changeInput(input("Owner, row 1"), "Alex Wilber");
    await React.act(async () => button("Save").click());

    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ owner: "Alex Wilber" }),
    ]);
    expect(document.body.textContent).not.toContain("Manage services");
  });
});
