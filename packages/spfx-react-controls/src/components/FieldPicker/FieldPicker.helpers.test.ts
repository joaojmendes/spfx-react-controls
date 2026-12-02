import { describe, expect, it } from "vitest";
import {
  FIELD_PICKER_PAGE_SIZE,
  FieldsOrderBy,
  buildFieldsFilter,
  buildFieldsRequestUrl,
  escapeODataString,
  isThrottlingError,
  mergeFieldPages,
  parseFieldsResponse,
} from "./FieldPicker.helpers";

const WEB = "https://contoso.sharepoint.com/sites/dev";
const LIST_ID = "11111111-2222-3333-4444-555555555555";

function decodeQuery(url: string): URLSearchParams {
  const queryIndex = url.indexOf("?");
  return new URLSearchParams(url.slice(queryIndex + 1));
}

describe("escapeODataString", () => {
  it("doubles single quotes", () => {
    expect(escapeODataString("O'Brien")).toBe("O''Brien");
  });

  it("leaves strings without quotes untouched", () => {
    expect(escapeODataString("Custom Columns")).toBe("Custom Columns");
  });
});

describe("buildFieldsFilter", () => {
  it("returns undefined when nothing narrows the query", () => {
    expect(buildFieldsFilter({}, "")).toBeUndefined();
  });

  it("builds a group clause", () => {
    expect(buildFieldsFilter({ group: "Custom Columns" }, "")).toBe(
      "Group eq 'Custom Columns'",
    );
  });

  it("escapes quotes in the group name", () => {
    expect(buildFieldsFilter({ group: "O'Brien" }, "")).toBe("Group eq 'O''Brien'");
  });

  it("adds Hidden eq false when includeHidden is false", () => {
    expect(buildFieldsFilter({ includeHidden: false }, "")).toBe("Hidden eq false");
  });

  it("adds ReadOnlyField eq false when includeReadOnly is false", () => {
    expect(buildFieldsFilter({ includeReadOnly: false }, "")).toBe(
      "ReadOnlyField eq false",
    );
  });

  it("combines group, hidden and read-only clauses", () => {
    expect(
      buildFieldsFilter({ group: "Base Columns", includeHidden: false, includeReadOnly: false }, ""),
    ).toBe("Group eq 'Base Columns' and Hidden eq false and ReadOnlyField eq false");
  });

  it("lets an explicit filter win over group / hidden / read-only", () => {
    expect(
      buildFieldsFilter(
        {
          filter: "TypeAsString eq 'Text'",
          group: "Base Columns",
          includeHidden: false,
          includeReadOnly: false,
        },
        "",
      ),
    ).toBe("(TypeAsString eq 'Text')");
  });

  it("appends the search term to the explicit filter", () => {
    expect(buildFieldsFilter({ filter: "TypeAsString eq 'Text'" }, "title")).toBe(
      "(TypeAsString eq 'Text') and (substringof('title',Title) or substringof('title',InternalName))",
    );
  });

  it("searches both Title and InternalName", () => {
    expect(buildFieldsFilter({}, "due")).toBe(
      "(substringof('due',Title) or substringof('due',InternalName))",
    );
  });

  it("escapes quotes in the search term", () => {
    expect(buildFieldsFilter({}, "O'Brien")).toBe(
      "(substringof('O''Brien',Title) or substringof('O''Brien',InternalName))",
    );
  });

  it("ignores whitespace-only search terms", () => {
    expect(buildFieldsFilter({}, "   ")).toBeUndefined();
  });
});

describe("buildFieldsRequestUrl", () => {
  it("targets the web fields endpoint when no list id is supplied", () => {
    const url = buildFieldsRequestUrl(WEB, {}, 0, 25);
    expect(url.startsWith(`${WEB}/_api/web/fields?`)).toBe(true);
  });

  it("targets the list fields endpoint when a list id is supplied", () => {
    const url = buildFieldsRequestUrl(WEB, { listId: LIST_ID }, 0, 25);
    expect(url.startsWith(`${WEB}/_api/web/lists(guid'${LIST_ID}')/fields?`)).toBe(true);
  });

  it("strips braces from the list id", () => {
    const url = buildFieldsRequestUrl(WEB, { listId: `{${LIST_ID}}` }, 0, 25);
    expect(url).toContain(`lists(guid'${LIST_ID}')`);
  });

  it("trims trailing slashes from the web url", () => {
    const url = buildFieldsRequestUrl(`${WEB}///`, {}, 0, 25);
    expect(url.startsWith(`${WEB}/_api/web/fields?`)).toBe(true);
  });

  it("selects the fields the picker needs", () => {
    const params = decodeQuery(buildFieldsRequestUrl(WEB, {}, 0, 25));
    const select = params.get("$select") ?? "";
    for (const name of [
      "Id",
      "Title",
      "InternalName",
      "TypeAsString",
      "Hidden",
      "ReadOnlyField",
      "Group",
      "Required",
    ]) {
      expect(select).toContain(name);
    }
  });

  it("encodes the paging parameters", () => {
    const params = decodeQuery(buildFieldsRequestUrl(WEB, {}, 50, 25));
    expect(params.get("$skip")).toBe("50");
    expect(params.get("$top")).toBe("25");
  });

  it("clamps negative offsets and non-positive page sizes", () => {
    const params = decodeQuery(buildFieldsRequestUrl(WEB, {}, -10, 0));
    expect(params.get("$skip")).toBe("0");
    expect(params.get("$top")).toBe("1");
  });

  it("orders by Title", () => {
    const params = decodeQuery(
      buildFieldsRequestUrl(WEB, { orderBy: FieldsOrderBy.Title }, 0, 25),
    );
    expect(params.get("$orderby")).toBe("Title");
  });

  it("orders by InternalName", () => {
    const params = decodeQuery(
      buildFieldsRequestUrl(WEB, { orderBy: FieldsOrderBy.InternalName }, 0, 25),
    );
    expect(params.get("$orderby")).toBe("InternalName");
  });

  it("omits $orderby when no order is requested", () => {
    const params = decodeQuery(buildFieldsRequestUrl(WEB, {}, 0, 25));
    expect(params.get("$orderby")).toBeNull();
  });

  it("encodes the filter", () => {
    const params = decodeQuery(
      buildFieldsRequestUrl(WEB, { includeHidden: false }, 0, 25, "due"),
    );
    expect(params.get("$filter")).toBe(
      "Hidden eq false and (substringof('due',Title) or substringof('due',InternalName))",
    );
  });
});

describe("parseFieldsResponse", () => {
  it("returns an empty page for a non-object response", () => {
    expect(parseFieldsResponse(null)).toEqual({ fields: [], hasMore: false, consumedHits: 0 });
    expect(parseFieldsResponse("nope")).toEqual({
      fields: [],
      hasMore: false,
      consumedHits: 0,
    });
  });

  it("maps a field row", () => {
    const page = parseFieldsResponse({
      value: [
        {
          Id: "abc",
          Title: "Due Date",
          InternalName: "DueDate",
          TypeAsString: "DateTime",
          Hidden: false,
          ReadOnlyField: true,
          Group: "Custom Columns",
          Required: true,
        },
      ],
    });

    expect(page.fields).toEqual([
      {
        id: "abc",
        internalName: "DueDate",
        title: "Due Date",
        typeAsString: "DateTime",
        hidden: false,
        readOnly: true,
        group: "Custom Columns",
        required: true,
      },
    ]);
  });

  it("falls back to the internal name for a missing title", () => {
    const page = parseFieldsResponse({ value: [{ InternalName: "DueDate" }] });
    expect(page.fields[0].title).toBe("DueDate");
  });

  it("falls back to the internal name for a missing id", () => {
    const page = parseFieldsResponse({ value: [{ InternalName: "DueDate" }] });
    expect(page.fields[0].id).toBe("DueDate");
  });

  it("defaults the type to Text", () => {
    const page = parseFieldsResponse({ value: [{ InternalName: "DueDate" }] });
    expect(page.fields[0].typeAsString).toBe("Text");
  });

  it("drops rows without an internal name", () => {
    const page = parseFieldsResponse({ value: [{ Title: "No internal name" }] });
    expect(page.fields).toEqual([]);
    expect(page.consumedHits).toBe(1);
  });

  it("drops excluded fields case-insensitively", () => {
    const page = parseFieldsResponse(
      {
        value: [
          { InternalName: "DueDate", Title: "Due Date" },
          { InternalName: "Title", Title: "Title" },
        ],
      },
      ["duedate"],
    );
    expect(page.fields.map((field) => field.internalName)).toEqual(["Title"]);
    expect(page.consumedHits).toBe(2);
  });

  it("de-duplicates by internal name", () => {
    const page = parseFieldsResponse({
      value: [{ InternalName: "DueDate" }, { InternalName: "DueDate" }],
    });
    expect(page.fields).toHaveLength(1);
    expect(page.consumedHits).toBe(2);
  });

  it("reports hasMore for a full page", () => {
    const value = Array.from({ length: 25 }, (_, index) => ({
      InternalName: `Field${index}`,
    }));
    expect(parseFieldsResponse({ value }, undefined, 25).hasMore).toBe(true);
  });

  it("reports no more results for a short page", () => {
    expect(parseFieldsResponse({ value: [{ InternalName: "A" }] }, undefined, 25).hasMore).toBe(
      false,
    );
  });

  it("honours odata.nextLink over the page size heuristic", () => {
    const page = parseFieldsResponse(
      { value: [{ InternalName: "A" }], "odata.nextLink": "https://next" },
      undefined,
      25,
    );
    expect(page.hasMore).toBe(true);
  });

  it("uses the default page size when none is supplied", () => {
    const value = Array.from({ length: FIELD_PICKER_PAGE_SIZE }, (_, index) => ({
      InternalName: `Field${index}`,
    }));
    expect(parseFieldsResponse({ value }).hasMore).toBe(true);
  });
});

describe("mergeFieldPages", () => {
  it("returns the existing array when nothing is appended", () => {
    const existing = [{ internalName: "A" }];
    expect(mergeFieldPages(existing, [])).toBe(existing);
  });

  it("appends new fields in order", () => {
    const merged = mergeFieldPages(
      [{ internalName: "A" }],
      [{ internalName: "B" }, { internalName: "C" }],
    );
    expect(merged.map((field) => field.internalName)).toEqual(["A", "B", "C"]);
  });

  it("drops duplicates already present", () => {
    const merged = mergeFieldPages(
      [{ internalName: "A" }, { internalName: "B" }],
      [{ internalName: "B" }, { internalName: "C" }],
    );
    expect(merged.map((field) => field.internalName)).toEqual(["A", "B", "C"]);
  });

  it("drops duplicates inside the incoming page", () => {
    const merged = mergeFieldPages([], [{ internalName: "A" }, { internalName: "A" }]);
    expect(merged).toHaveLength(1);
  });
});

describe("isThrottlingError", () => {
  it("detects 429", () => {
    expect(isThrottlingError({ statusCode: 429 })).toBe(true);
  });

  it("detects 503", () => {
    expect(isThrottlingError({ status: 503 })).toBe(true);
  });

  it("ignores other statuses", () => {
    expect(isThrottlingError({ statusCode: 500 })).toBe(false);
  });

  it("ignores non-objects", () => {
    expect(isThrottlingError("boom")).toBe(false);
    expect(isThrottlingError(undefined)).toBe(false);
  });
});
