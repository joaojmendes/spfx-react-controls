import { describe, expect, it } from "vitest";
import {
  DOCUMENT_LIBRARY_BASE_TEMPLATE,
  LibsOrderBy,
  buildListsFilter,
  buildListsRequestUrl,
  escapeODataString,
  isThrottlingError,
  mergeListPages,
  parseListsResponse,
} from "./ListPicker.helpers";

const WEB = "https://contoso.sharepoint.com/sites/dev";

function decodeQuery(url: string): URLSearchParams {
  const queryIndex = url.indexOf("?");
  return new URLSearchParams(url.slice(queryIndex + 1));
}

describe("escapeODataString", () => {
  it("doubles single quotes", () => {
    expect(escapeODataString("O'Brien")).toBe("O''Brien");
  });

  it("leaves strings without quotes untouched", () => {
    expect(escapeODataString("Documents")).toBe("Documents");
  });
});

describe("buildListsFilter", () => {
  it("returns undefined when nothing narrows the query", () => {
    expect(buildListsFilter({}, "")).toBeUndefined();
  });

  it("builds a single base template clause", () => {
    expect(buildListsFilter({ baseTemplate: 101 }, "")).toBe("BaseTemplate eq 101");
  });

  it("groups multiple base templates in parentheses", () => {
    expect(buildListsFilter({ baseTemplate: [100, 101] }, "")).toBe(
      "(BaseTemplate eq 100 or BaseTemplate eq 101)",
    );
  });

  it("adds the hidden clause when includeHidden is false", () => {
    expect(buildListsFilter({ baseTemplate: 101, includeHidden: false }, "")).toBe(
      "BaseTemplate eq 101 and Hidden eq false",
    );
  });

  it("does not add the hidden clause when includeHidden is true", () => {
    expect(buildListsFilter({ baseTemplate: 101, includeHidden: true }, "")).toBe(
      "BaseTemplate eq 101",
    );
  });

  it("lets an explicit filter win over baseTemplate and includeHidden", () => {
    expect(
      buildListsFilter(
        { filter: "BaseTemplate eq 100", baseTemplate: 101, includeHidden: false },
        "",
      ),
    ).toBe("(BaseTemplate eq 100)");
  });

  it("appends the search term to the filter", () => {
    expect(buildListsFilter({ baseTemplate: 101 }, "Docs")).toBe(
      "BaseTemplate eq 101 and substringof('Docs',Title)",
    );
  });

  it("escapes quotes in the search term", () => {
    expect(buildListsFilter({}, "O'Brien")).toBe("substringof('O''Brien',Title)");
  });

  it("ignores a whitespace-only search term", () => {
    expect(buildListsFilter({ baseTemplate: 101 }, "   ")).toBe("BaseTemplate eq 101");
  });
});

describe("buildListsRequestUrl", () => {
  it("targets the lists endpoint of the given web", () => {
    const url = buildListsRequestUrl(WEB, {}, 0, 25);
    expect(url.startsWith(`${WEB}/_api/web/lists?`)).toBe(true);
  });

  it("strips trailing slashes from the web url", () => {
    const url = buildListsRequestUrl(`${WEB}/`, {}, 0, 25);
    expect(url.startsWith(`${WEB}/_api/web/lists?`)).toBe(true);
  });

  it("requests the expected fields", () => {
    const params = decodeQuery(buildListsRequestUrl(WEB, {}, 0, 25));
    expect(params.get("$select")).toBe(
      "Id,Title,BaseTemplate,ItemCount,LastItemModifiedDate",
    );
  });

  it("maps the offset and page size to $skip and $top", () => {
    const params = decodeQuery(buildListsRequestUrl(WEB, {}, 50, 25));
    expect(params.get("$skip")).toBe("50");
    expect(params.get("$top")).toBe("25");
  });

  it("clamps negative offsets and non-positive page sizes", () => {
    const params = decodeQuery(buildListsRequestUrl(WEB, {}, -10, 0));
    expect(params.get("$skip")).toBe("0");
    expect(params.get("$top")).toBe("1");
  });

  it("adds $orderby for the requested sort order", () => {
    expect(decodeQuery(buildListsRequestUrl(WEB, { orderBy: LibsOrderBy.Title }, 0, 25)).get(
      "$orderby",
    )).toBe("Title");
    expect(decodeQuery(buildListsRequestUrl(WEB, { orderBy: LibsOrderBy.Id }, 0, 25)).get(
      "$orderby",
    )).toBe("Id");
  });

  it("omits $orderby when no sort order is requested", () => {
    expect(decodeQuery(buildListsRequestUrl(WEB, {}, 0, 25)).get("$orderby")).toBeNull();
  });

  it("expands ContentTypes only when a content type filter is used", () => {
    const without = decodeQuery(buildListsRequestUrl(WEB, {}, 0, 25));
    expect(without.get("$expand")).toBeNull();

    const withCt = decodeQuery(
      buildListsRequestUrl(WEB, { contentTypeId: "0x0101" }, 0, 25),
    );
    expect(withCt.get("$expand")).toBe("ContentTypes");
    expect(withCt.get("$select")).toContain("ContentTypes/Id");
  });

  it("encodes the filter", () => {
    const url = buildListsRequestUrl(WEB, { baseTemplate: 101 }, 0, 25);
    expect(url).toContain("$filter=BaseTemplate%20eq%20101");
  });
});

describe("parseListsResponse", () => {
  it("returns an empty page for a non-object payload", () => {
    expect(parseListsResponse(null)).toEqual({ lists: [], hasMore: false, consumedHits: 0 });
  });

  it("returns an empty page when value is missing", () => {
    expect(parseListsResponse({})).toEqual({ lists: [], hasMore: false, consumedHits: 0 });
  });

  it("maps rows to strongly typed items", () => {
    const page = parseListsResponse({
      value: [
        {
          Id: "abc",
          Title: "Documents",
          BaseTemplate: 101,
          ItemCount: 12,
          LastItemModifiedDate: "2024-01-01T00:00:00Z",
        },
      ],
    });

    expect(page.lists).toEqual([
      {
        id: "abc",
        title: "Documents",
        baseTemplate: 101,
        itemCount: 12,
        lastItemModifiedDate: "2024-01-01T00:00:00Z",
      },
    ]);
    expect(page.consumedHits).toBe(1);
  });

  it("drops rows without an id or title", () => {
    const page = parseListsResponse({
      value: [{ Id: "abc" }, { Title: "No id" }, { Id: "def", Title: "Tasks" }],
    });

    expect(page.lists.map((list) => list.id)).toEqual(["def"]);
    // consumedHits counts raw rows, not surviving rows.
    expect(page.consumedHits).toBe(3);
  });

  it("de-duplicates rows by id", () => {
    const page = parseListsResponse({
      value: [
        { Id: "abc", Title: "Documents" },
        { Id: "abc", Title: "Documents" },
      ],
    });

    expect(page.lists).toHaveLength(1);
    expect(page.consumedHits).toBe(2);
  });

  it("filters rows by content type id prefix, case-insensitively", () => {
    const page = parseListsResponse(
      {
        value: [
          {
            Id: "abc",
            Title: "Pages",
            ContentTypes: [{ Id: { StringValue: "0x0101009D1CB255DA76424F860D91F20E6C4118" } }],
          },
          {
            Id: "def",
            Title: "Documents",
            ContentTypes: [{ Id: { StringValue: "0x0101" } }],
          },
        ],
      },
      "0x0101009d1c",
    );

    expect(page.lists.map((list) => list.id)).toEqual(["abc"]);
    expect(page.consumedHits).toBe(2);
  });

  it("reports hasMore when the page is full", () => {
    const rows = Array.from({ length: 25 }, (_, index) => ({
      Id: `id-${index}`,
      Title: `List ${index}`,
    }));
    expect(parseListsResponse({ value: rows }, undefined, 25).hasMore).toBe(true);
  });

  it("reports no more results when the page is short", () => {
    const rows = Array.from({ length: 3 }, (_, index) => ({
      Id: `id-${index}`,
      Title: `List ${index}`,
    }));
    expect(parseListsResponse({ value: rows }, undefined, 25).hasMore).toBe(false);
  });

  it("honours an odata.nextLink even for a short page", () => {
    const page = parseListsResponse(
      { value: [{ Id: "abc", Title: "Documents" }], "odata.nextLink": "https://next" },
      undefined,
      25,
    );
    expect(page.hasMore).toBe(true);
  });
});

describe("mergeListPages", () => {
  it("returns the existing array when nothing is appended", () => {
    const existing = [{ id: "a" }];
    expect(mergeListPages(existing, [])).toBe(existing);
  });

  it("appends new items in order", () => {
    expect(mergeListPages([{ id: "a" }], [{ id: "b" }, { id: "c" }])).toEqual([
      { id: "a" },
      { id: "b" },
      { id: "c" },
    ]);
  });

  it("drops duplicates already present", () => {
    expect(mergeListPages([{ id: "a" }, { id: "b" }], [{ id: "b" }, { id: "c" }])).toEqual([
      { id: "a" },
      { id: "b" },
      { id: "c" },
    ]);
  });

  it("drops duplicates inside the incoming page", () => {
    expect(mergeListPages([], [{ id: "a" }, { id: "a" }])).toEqual([{ id: "a" }]);
  });
});

describe("isThrottlingError", () => {
  it("detects HTTP 429", () => {
    expect(isThrottlingError({ statusCode: 429 })).toBe(true);
  });

  it("detects HTTP 503", () => {
    expect(isThrottlingError({ status: 503 })).toBe(true);
  });

  it("ignores other statuses", () => {
    expect(isThrottlingError({ statusCode: 500 })).toBe(false);
  });

  it("ignores non-object errors", () => {
    expect(isThrottlingError(new Error("boom"))).toBe(false);
    expect(isThrottlingError(undefined)).toBe(false);
  });
});

describe("DOCUMENT_LIBRARY_BASE_TEMPLATE", () => {
  it("is the document library base template", () => {
    expect(DOCUMENT_LIBRARY_BASE_TEMPLATE).toBe(101);
  });
});
