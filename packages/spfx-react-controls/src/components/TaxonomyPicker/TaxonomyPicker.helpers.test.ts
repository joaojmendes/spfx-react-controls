import { describe, expect, it } from "vitest";
import {
  TAXONOMY_PICKER_PAGE_SIZE,
  buildTermsRequestUrl,
  getTermLabel,
  isThrottlingError,
  mergeTermPages,
  normaliseTermSetId,
  parseTermsResponse,
  toTaxonomyPickerTerm,
  trimTrailingSlashes,
} from "./TaxonomyPicker.helpers";

const WEB = "https://contoso.sharepoint.com/sites/intranet";
const SET = "a1b2c3d4-0000-0000-0000-000000000001";
const TERM = "b1b2c3d4-0000-0000-0000-000000000002";

describe("TaxonomyPicker.helpers", () => {
  it("exposes a 25 item default page size", () => {
    expect(TAXONOMY_PICKER_PAGE_SIZE).toBe(25);
  });

  it("trims trailing slashes", () => {
    expect(trimTrailingSlashes("https://contoso.sharepoint.com/sites/intranet///")).toBe(
      "https://contoso.sharepoint.com/sites/intranet",
    );
  });

  describe("normaliseTermSetId", () => {
    it("strips braces and lower-cases the GUID", () => {
      expect(normaliseTermSetId("{A1B2C3D4-0000-0000-0000-000000000001}")).toBe(SET);
    });

    it("keeps an already normalised GUID untouched", () => {
      expect(normaliseTermSetId(SET)).toBe(SET);
    });

    it("trims surrounding whitespace", () => {
      expect(normaliseTermSetId(`  ${SET}  `)).toBe(SET);
    });

    it("returns an empty id for missing input instead of throwing", () => {
      expect(normaliseTermSetId(undefined)).toBe("");
      expect(normaliseTermSetId(null)).toBe("");
    });
  });

  describe("buildTermsRequestUrl", () => {
    it("lists the root terms of the term set", () => {
      const url = buildTermsRequestUrl(WEB, SET, undefined, 25);

      expect(url).toContain(`/_api/v2.1/termStore/sets/${SET}/getLegacyChildren?`);
      expect(url).not.toContain("/terms/");
      expect(url).toContain("$top=25");
      expect(url).not.toContain("$skip=");
    });

    it("lists the children of a parent term", () => {
      const url = buildTermsRequestUrl(WEB, SET, TERM, 10);

      expect(url).toContain(`/_api/v2.1/termStore/sets/${SET}/terms/${TERM}/getLegacyChildren?`);
      expect(url).toContain("$top=10");
    });

    it("normalises braced ids in the path", () => {
      const url = buildTermsRequestUrl(WEB, `{${SET}}`, `{${TERM}}`, 25);

      expect(url).toContain(`/sets/${SET}/terms/${TERM}/getLegacyChildren`);
    });

    it("appends the skiptoken when paging", () => {
      const url = buildTermsRequestUrl(WEB, SET, undefined, 25, "abc+def/==");

      expect(url).toContain("$skiptoken=abc%2Bdef%2F%3D%3D");
    });

    it("omits the skiptoken on the first page", () => {
      const url = buildTermsRequestUrl(WEB, SET, undefined, 25);

      expect(url).not.toContain("$skiptoken");
    });

    it("clamps non-positive page sizes", () => {
      const url = buildTermsRequestUrl(WEB, SET, undefined, 0);

      expect(url).toContain("$top=1");
    });
  });

  describe("getTermLabel", () => {
    const labels = [
      { name: "Budget", languageTag: "en-US", isDefault: true },
      { name: "Orçamento", languageTag: "pt-PT" },
    ];

    it("prefers the label matching the requested language", () => {
      expect(getTermLabel(labels, "pt-PT")).toBe("Orçamento");
    });

    it("matches the language case-insensitively", () => {
      expect(getTermLabel(labels, "PT-pt")).toBe("Orçamento");
    });

    it("falls back to the default label", () => {
      expect(getTermLabel(labels, "fr-FR")).toBe("Budget");
    });

    it("falls back to the first label when none is default", () => {
      expect(getTermLabel([{ name: "Alpha" }, { name: "Beta" }])).toBe("Alpha");
    });

    it("returns undefined when there is no usable label", () => {
      expect(getTermLabel(undefined)).toBeUndefined();
      expect(getTermLabel([])).toBeUndefined();
      expect(getTermLabel([{ name: "" }])).toBeUndefined();
    });
  });

  describe("parseTermsResponse", () => {
    it("maps a term row to a picker item", () => {
      const page = parseTermsResponse(
        {
          value: [
            {
              id: TERM,
              labels: [{ name: "Budget", languageTag: "en-US", isDefault: true }],
              childrenCount: 2,
              isAvailableForTagging: true,
            },
          ],
        },
        25,
      );

      expect(page.terms).toHaveLength(1);
      expect(page.terms[0]).toMatchObject({
        id: TERM,
        name: "Budget",
        path: "Budget",
        pathSegments: ["Budget"],
        childrenCount: 2,
        isAvailableForTagging: true,
      });
    });

    it("prefixes the path with the parent segments", () => {
      const page = parseTermsResponse(
        { value: [{ id: TERM, labels: [{ name: "Q1" }] }] },
        25,
        undefined,
        ["Finance", "Budget"],
      );

      expect(page.terms[0].path).toBe("Finance|Budget|Q1");
      expect(page.terms[0].pathSegments).toEqual(["Finance", "Budget", "Q1"]);
    });

    it("resolves the label for the requested language", () => {
      const page = parseTermsResponse(
        {
          value: [
            {
              id: TERM,
              labels: [
                { name: "Budget", languageTag: "en-US", isDefault: true },
                { name: "Orçamento", languageTag: "pt-PT" },
              ],
            },
          ],
        },
        25,
        "pt-PT",
      );

      expect(page.terms[0].name).toBe("Orçamento");
    });

    it("drops rows without an id or a label", () => {
      const page = parseTermsResponse(
        { value: [{ labels: [{ name: "No id" }] }, { id: TERM, labels: [] }] },
        25,
      );

      expect(page.terms).toHaveLength(0);
      expect(page.consumedHits).toBe(2);
    });

    it("de-duplicates rows by id", () => {
      const page = parseTermsResponse(
        {
          value: [
            { id: TERM, labels: [{ name: "Alpha" }] },
            { id: TERM, labels: [{ name: "Alpha" }] },
          ],
        },
        25,
      );

      expect(page.terms).toHaveLength(1);
      expect(page.consumedHits).toBe(2);
    });

    it("reports hasMore when the page is full", () => {
      const rows = Array.from({ length: 25 }, (_, index) => ({
        id: `term-${index}`,
        labels: [{ name: `Term ${index}` }],
      }));

      expect(parseTermsResponse({ value: rows }, 25).hasMore).toBe(true);
    });

    it("reports no more pages when the page is short", () => {
      const page = parseTermsResponse(
        { value: [{ id: TERM, labels: [{ name: "Alpha" }] }] },
        25,
      );

      expect(page.hasMore).toBe(false);
    });

    it("reads the skiptoken from @odata.nextLink", () => {
      const page = parseTermsResponse(
        {
          value: [{ id: TERM, labels: [{ name: "Alpha" }] }],
          "@odata.nextLink": `${WEB}/_api/v2.1/termStore/sets/${SET}/getLegacyChildren?$skiptoken=abc`,
        },
        25,
      );

      expect(page.nextSkiptoken).toBe("abc");
      expect(page.hasMore).toBe(true);
    });

    it("reports no more pages when nextLink carries no skiptoken", () => {
      const page = parseTermsResponse(
        {
          value: [{ id: TERM, labels: [{ name: "Alpha" }] }],
          "@odata.nextLink": `${WEB}/_api/v2.1/termStore/sets/${SET}/getLegacyChildren`,
        },
        25,
      );

      expect(page.nextSkiptoken).toBeUndefined();
      expect(page.hasMore).toBe(false);
    });

    it("reads isAvailableForTagging reported per term set", () => {
      const page = parseTermsResponse(
        {
          value: [
            {
              id: TERM,
              labels: [{ name: "Alpha" }],
              isAvailableForTagging: [{ setId: SET, isAvailable: false }],
            },
          ],
        },
        25,
      );

      expect(page.terms[0].isAvailableForTagging).toBe(false);
    });

    it("reads the total count when the service reports it", () => {
      const page = parseTermsResponse(
        { value: [], "@odata.count": 42 },
        25,
      );

      expect(page.total).toBe(42);
    });

    it("tolerates a malformed body", () => {
      expect(parseTermsResponse(null)).toEqual({
        terms: [],
        hasMore: false,
        consumedHits: 0,
        nextSkiptoken: undefined,
      });
      expect(parseTermsResponse({})).toEqual({
        terms: [],
        hasMore: false,
        consumedHits: 0,
        nextSkiptoken: undefined,
      });
    });
  });

  describe("mergeTermPages", () => {
    it("appends new terms and drops duplicates", () => {
      const merged = mergeTermPages(
        [{ id: "a" }, { id: "b" }],
        [{ id: "b" }, { id: "c" }],
      );

      expect(merged.map((term) => term.id)).toEqual(["a", "b", "c"]);
    });

    it("returns the existing list when nothing is appended", () => {
      const existing = [{ id: "a" }];
      expect(mergeTermPages(existing, [])).toBe(existing);
    });
  });

  describe("toTaxonomyPickerTerm", () => {
    it("maps an option onto the PnP-compatible term shape", () => {
      const term = toTaxonomyPickerTerm({
        id: TERM,
        name: "Budget",
        path: "Finance|Budget",
        termSetId: SET,
        childrenCount: 0,
      });

      expect(term).toMatchObject({
        key: TERM,
        id: TERM,
        name: "Budget",
        path: "Finance|Budget",
        termSetId: SET,
        childrenCount: 0,
      });
    });
  });

  describe("isThrottlingError", () => {
    it("detects 429 and 503 responses", () => {
      expect(isThrottlingError({ statusCode: 429 })).toBe(true);
      expect(isThrottlingError({ status: 503 })).toBe(true);
    });

    it("ignores other failures", () => {
      expect(isThrottlingError({ statusCode: 500 })).toBe(false);
      expect(isThrottlingError(new Error("boom"))).toBe(false);
      expect(isThrottlingError(undefined)).toBe(false);
    });
  });
});
