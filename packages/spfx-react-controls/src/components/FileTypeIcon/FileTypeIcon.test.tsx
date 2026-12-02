// @vitest-environment happy-dom

import * as React from "react";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { FileTypeIconMap } from "@fluentui/react-file-type-icons";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileTypeIcon } from "./FileTypeIcon";
import {
  FILE_TYPE_ICON_CDN_BASE_URL,
  FILE_TYPE_ICON_NAMES,
} from "./FileTypeIcon.constants";
import { getFileTypeIconName } from "./FileTypeIcon.utils";
import type { IFileTypeIconProps } from "./IFileTypeIconProps";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

async function renderIcon(props: IFileTypeIconProps): Promise<HTMLImageElement> {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>
        <FileTypeIcon {...props} />
      </FluentProvider>,
    );
  });
  const image = host.querySelector("img");
  if (!image) throw new Error("Icon image not rendered");
  return image;
}

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
});

describe("getFileTypeIconName", () => {
  it("covers every Fluent icon and extension", () => {
    expect([...FILE_TYPE_ICON_NAMES].sort()).toEqual(Object.keys(FileTypeIconMap).sort());

    for (const [name, { extensions = [] }] of Object.entries(FileTypeIconMap)) {
      for (const extension of extensions) {
        expect(getFileTypeIconName({ extension })).toBe(name);
      }
    }
  });

  it.each([
    [{ path: "https://contoso.sharepoint.com/Shared%20Documents/Q4.DOCX?web=1#p2" }, "docx"],
    [{ path: "C:\\Users\\megan\\budget.xlsm" }, "xlsx"],
    [{ extension: ".PPTX" }, "pptx"],
    [{ extension: "mp4", path: "notes.txt" }, "video"],
    [{ iconName: "folder", path: "contract.pdf" }, "folder"],
    [{ path: "https://contoso.sharepoint.com/sites/hr/" }, "genericfile"],
    [{ path: "setup.unknown" }, "genericfile"],
    [{}, "genericfile"],
  ] as const)("resolves %o to %s", (options, expected) => {
    expect(getFileTypeIconName(options)).toBe(expected);
  });
});

describe("FileTypeIcon", () => {
  it("renders the icon with high DPI artwork and forwards image props", async () => {
    const onClick = vi.fn();
    const image = await renderIcon({ path: "Budget.xlsx", size: 48, onClick });

    expect(image.getAttribute("src")).toBe(`${FILE_TYPE_ICON_CDN_BASE_URL}/48/xlsx.svg`);
    expect(image.getAttribute("srcset")).toContain(
      `${FILE_TYPE_ICON_CDN_BASE_URL}/48_1.5x/xlsx.svg 1.5x`,
    );
    expect(image.getAttribute("alt")).toBe("xlsx");
    expect(image.getAttribute("width")).toBe("48");
    image.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("uses a custom base URL and alt text, without 1.5x artwork at size 20", async () => {
    const image = await renderIcon({
      iconName: "sponews",
      size: 20,
      baseUrl: "https://cdn.contoso.com/item-types/",
      alt: "",
    });

    expect(image.getAttribute("src")).toBe("https://cdn.contoso.com/item-types/20/sponews.svg");
    expect(image.hasAttribute("srcset")).toBe(false);
    expect(image.getAttribute("alt")).toBe("");
  });
});
