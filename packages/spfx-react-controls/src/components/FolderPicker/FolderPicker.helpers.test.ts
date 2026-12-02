import { describe, expect, it } from "vitest";
import {
  FOLDER_PICKER_PAGE_SIZE,
  buildFolderPath,
  buildFoldersRequestUrl,
  encodeFolderPath,
  escapeODataString,
  getFoldersErrorMessage,
  getFolderName,
  getParentFolderUrl,
  isThrottlingError,
  mergeFolderPages,
  parseFoldersResponse,
  toFolderPickerFolder,
  trimTrailingSlashes,
} from "./FolderPicker.helpers";

const WEB = "https://contoso.sharepoint.com/sites/intranet";
const ROOT = "/sites/intranet/Shared Documents";

describe("FolderPicker.helpers", () => {
  it("exposes a 25 item default page size", () => {
    expect(FOLDER_PICKER_PAGE_SIZE).toBe(25);
  });

  it("escapes single quotes for OData literals", () => {
    expect(escapeODataString("O'Brien")).toBe("O''Brien");
  });

  it("trims trailing slashes", () => {
    expect(trimTrailingSlashes("/a/b///")).toBe("/a/b");
    expect(trimTrailingSlashes("/a/b")).toBe("/a/b");
    expect(trimTrailingSlashes("/")).toBe("/");
  });

  it("encodes folder paths without escaping the separators", () => {
    expect(encodeFolderPath("/sites/intranet/Shared Documents")).toBe(
      "/sites/intranet/Shared%20Documents",
    );
    expect(encodeFolderPath("/sites/intranet/Shared Documents/Budgets")).toBe(
      "/sites/intranet/Shared%20Documents/Budgets",
    );
    expect(encodeFolderPath("/sites/a#b/c?d")).toBe("/sites/a%23b/c%3Fd");
    expect(encodeFolderPath("/sites/O'Brien")).toBe("/sites/O''Brien");
  });

  it("derives the folder name from the server-relative URL", () => {
    expect(getFolderName("/sites/intranet/Shared Documents/Reports")).toBe("Reports");
    expect(getFolderName("/sites/intranet/Shared Documents/")).toBe("Shared Documents");
  });

  describe("buildFoldersRequestUrl", () => {
    it("lists the direct children of the current folder", () => {
      const url = buildFoldersRequestUrl(WEB, { folderServerRelativeUrl: ROOT }, 0, 25);

      expect(url).toContain(
        `${WEB}/_api/web/GetFolderByServerRelativeUrl('${encodeFolderPath(ROOT)}')/Folders`,
      );
      expect(url).toContain("$top=25");
      expect(url).toContain("$skip=0");
      expect(url).toContain("$orderby=Name");
      expect(url).toContain("$select=");
      expect(url).not.toContain("$filter=");
    });

    it("keeps path separators literal so SharePoint can resolve the folder", () => {
      const url = buildFoldersRequestUrl(WEB, { folderServerRelativeUrl: ROOT }, 0, 25);

      expect(url).toContain(
        "GetFolderByServerRelativeUrl('/sites/intranet/Shared%20Documents')/Folders",
      );
      expect(url).not.toContain("%2F");
    });

    it("uses GetFolderByServerRelativeUrl for a tenant-root web", () => {
      const url = buildFoldersRequestUrl(
        "https://contoso.sharepoint.com",
        { folderServerRelativeUrl: "/" },
        0,
        25,
      );

      expect(url).toContain(
        "https://contoso.sharepoint.com/_api/web/GetFolderByServerRelativeUrl('/')/Folders?",
      );
    });

    it("preserves actionable folder request errors", () => {
      expect(getFoldersErrorMessage(new Error("SharePoint REST returned 400: Bad Request"))).toBe(
        "SharePoint REST returned 400: Bad Request",
      );
      expect(getFoldersErrorMessage(undefined)).toBe(
        "Unable to load folders. Please try again.",
      );
    });

    it("advances the offset for subsequent pages", () => {
      const url = buildFoldersRequestUrl(WEB, { folderServerRelativeUrl: ROOT }, 50, 25);

      expect(url).toContain("$skip=50");
      expect(url).toContain("$top=25");
    });

    it("switches to a recursive, scoped search when a term is supplied", () => {
      const url = buildFoldersRequestUrl(WEB, { folderServerRelativeUrl: ROOT }, 0, 25, "rep");

      expect(url).toContain(`${WEB}/_api/web/folders?`);
      const filter = decodeURIComponent(url.split("$filter=")[1]);
      expect(filter).toContain("substringof('rep',Name)");
      expect(filter).toContain(`startswith(ServerRelativeUrl,'${ROOT}/')`);
    });

    it("escapes quotes in the search term", () => {
      const url = buildFoldersRequestUrl(WEB, { folderServerRelativeUrl: ROOT }, 0, 25, "O'Brien");

      expect(decodeURIComponent(url)).toContain("substringof('O''Brien',Name)");
    });

    it("scopes a root-site search without duplicating the slash", () => {
      const url = buildFoldersRequestUrl(
        "https://contoso.sharepoint.com",
        { folderServerRelativeUrl: "/" },
        0,
        25,
        "rep",
      );

      const filter = decodeURIComponent(url.split("$filter=")[1]);
      expect(filter).toContain("startswith(ServerRelativeUrl,'/')");
      expect(filter).not.toContain("startswith(ServerRelativeUrl,'//')");
    });

    it("clamps invalid offsets and page sizes", () => {
      const url = buildFoldersRequestUrl(WEB, { folderServerRelativeUrl: ROOT }, -5, 0);

      expect(url).toContain("$skip=0");
      expect(url).toContain("$top=1");
    });
  });

  describe("parseFoldersResponse", () => {
    it("maps rows onto picker page items", () => {
      const result = parseFoldersResponse(
        {
          value: [
            {
              Name: "Reports",
              ServerRelativeUrl: `${ROOT}/Reports`,
              ItemCount: 4,
              TimeLastModified: "2024-01-01T00:00:00Z",
            },
          ],
        },
        25,
      );

      expect(result.folders).toEqual([
        {
          id: `${ROOT}/Reports`,
          name: "Reports",
          serverRelativeUrl: `${ROOT}/Reports`,
          itemCount: 4,
          timeLastModified: "2024-01-01T00:00:00Z",
        },
      ]);
      expect(result.consumedHits).toBe(1);
      expect(result.hasMore).toBe(false);
    });

    it("reports more results when a full page is returned", () => {
      const rows = Array.from({ length: 25 }, (_, index) => ({
        Name: `F${index}`,
        ServerRelativeUrl: `${ROOT}/F${index}`,
      }));

      const result = parseFoldersResponse({ value: rows }, 25);

      expect(result.hasMore).toBe(true);
      expect(result.consumedHits).toBe(25);
    });

    it("honours odata.nextLink as authoritative", () => {
      const result = parseFoldersResponse(
        { value: [{ Name: "A", ServerRelativeUrl: `${ROOT}/A` }], "odata.nextLink": "next" },
        25,
      );

      expect(result.hasMore).toBe(true);
    });

    it("honours @odata.nextLink as authoritative", () => {
      const result = parseFoldersResponse(
        {
          value: [{ Name: "A", ServerRelativeUrl: `${ROOT}/A` }],
          "@odata.nextLink": "next",
        },
        25,
      );

      expect(result.hasMore).toBe(true);
    });

    it("parses the verbose SharePoint response envelope", () => {
      const result = parseFoldersResponse(
        {
          d: {
            results: [{ Name: "A", ServerRelativeUrl: `${ROOT}/A` }],
            __next: "next",
          },
        },
        25,
      );

      expect(result.folders).toHaveLength(1);
      expect(result.folders[0].name).toBe("A");
      expect(result.consumedHits).toBe(1);
      expect(result.hasMore).toBe(true);
    });

    it("drops rows without a server-relative URL", () => {
      const result = parseFoldersResponse(
        { value: [{ Name: "A" }, { Name: "B", ServerRelativeUrl: `${ROOT}/B` }] },
        25,
      );

      expect(result.folders).toHaveLength(1);
      expect(result.consumedHits).toBe(2);
    });

    it("de-duplicates repeated rows", () => {
      const row = { Name: "A", ServerRelativeUrl: `${ROOT}/A` };
      const result = parseFoldersResponse({ value: [row, row] }, 25);

      expect(result.folders).toHaveLength(1);
      expect(result.consumedHits).toBe(2);
    });

    it("returns an empty page for a malformed body", () => {
      expect(parseFoldersResponse(null)).toEqual({
        folders: [],
        hasMore: false,
        consumedHits: 0,
      });
      expect(parseFoldersResponse({})).toEqual({
        folders: [],
        hasMore: false,
        consumedHits: 0,
      });
    });
  });

  describe("mergeFolderPages", () => {
    it("appends new items and drops duplicates", () => {
      const merged = mergeFolderPages(
        [{ id: "a" }, { id: "b" }],
        [{ id: "b" }, { id: "c" }],
      );

      expect(merged.map((item) => item.id)).toEqual(["a", "b", "c"]);
    });

    it("returns the existing array when nothing is appended", () => {
      const existing = [{ id: "a" }];
      expect(mergeFolderPages(existing, [])).toBe(existing);
    });
  });

  describe("buildFolderPath", () => {
    it("returns the root segment when the current folder is the root", () => {
      const path = buildFolderPath(ROOT, ROOT);

      expect(path).toEqual([
        { name: "Shared Documents", serverRelativeUrl: ROOT, isCurrent: true },
      ]);
    });

    it("builds every segment down to the current folder", () => {
      const path = buildFolderPath(ROOT, `${ROOT}/Reports/2024`);

      expect(path.map((segment) => segment.name)).toEqual([
        "Shared Documents",
        "Reports",
        "2024",
      ]);
      expect(path[0].isCurrent).toBe(false);
      expect(path[2].isCurrent).toBe(true);
    });

    it("falls back to the current folder when no root is known", () => {
      const path = buildFolderPath("", `${ROOT}/Reports`);

      expect(path).toEqual([
        { name: "Reports", serverRelativeUrl: `${ROOT}/Reports`, isCurrent: true },
      ]);
    });

    it("returns an empty path when nothing is known", () => {
      expect(buildFolderPath("", "")).toEqual([]);
    });
  });

  describe("getParentFolderUrl", () => {
    it("returns undefined at the root", () => {
      expect(getParentFolderUrl(ROOT, ROOT)).toBeUndefined();
    });

    it("returns the parent folder", () => {
      expect(getParentFolderUrl(ROOT, `${ROOT}/Reports/2024`)).toBe(`${ROOT}/Reports`);
    });

    it("clamps to the root", () => {
      expect(getParentFolderUrl(ROOT, `${ROOT}/Reports`)).toBe(ROOT);
    });

    it("refuses to escape the root", () => {
      expect(getParentFolderUrl(ROOT, "/sites/intranet/Other")).toBeUndefined();
    });
  });

  it("maps an option onto the PnP folder shape", () => {
    expect(toFolderPickerFolder({ name: "Reports", serverRelativeUrl: `${ROOT}/Reports` })).toEqual({
      Name: "Reports",
      ServerRelativeUrl: `${ROOT}/Reports`,
    });
  });

  describe("isThrottlingError", () => {
    it("detects 429 and 503", () => {
      expect(isThrottlingError({ statusCode: 429 })).toBe(true);
      expect(isThrottlingError({ status: 503 })).toBe(true);
    });

    it("ignores other statuses and non-objects", () => {
      expect(isThrottlingError({ statusCode: 500 })).toBe(false);
      expect(isThrottlingError(new Error("boom"))).toBe(false);
      expect(isThrottlingError(undefined)).toBe(false);
    });
  });
});
