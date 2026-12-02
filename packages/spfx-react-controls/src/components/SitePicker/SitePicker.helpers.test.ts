// @vitest-environment happy-dom

import { describe, expect, it } from "vitest";
import {
  SITE_PICKER_DISCOVERY_QUERY,
  buildSiteSearchRequestBody,
  isThrottlingError,
  mapSearchHitToSite,
  mergeSitePages,
  parseSiteSearchResponse,
} from "./SitePicker.helpers";

describe("buildSiteSearchRequestBody", () => {
  it("targets the site entity type with from/size pagination", () => {
    const body = buildSiteSearchRequestBody("marketing", 25, 25);

    expect(body.requests).toHaveLength(1);
    expect(body.requests[0]).toMatchObject({
      entityTypes: ["site"],
      query: { queryString: "marketing" },
      from: 25,
      size: 25,
    });
  });

  it("falls back to the discovery query when the search text is blank", () => {
    expect(buildSiteSearchRequestBody("   ", 0, 25).requests[0].query.queryString).toBe(
      SITE_PICKER_DISCOVERY_QUERY,
    );
  });

  it("never sends a negative offset or a zero page size", () => {
    const body = buildSiteSearchRequestBody("x", -10, 0);
    expect(body.requests[0].from).toBe(0);
    expect(body.requests[0].size).toBe(1);
  });
});

describe("parseSiteSearchResponse", () => {
  it("maps hits to sites and reports moreResultsAvailable", () => {
    const page = parseSiteSearchResponse({
      value: [
        {
          hitsContainers: [
            {
              total: 42,
              moreResultsAvailable: true,
              hits: [
                {
                  hitId: "contoso.sharepoint.com,1,2",
                  resource: {
                    id: "contoso.sharepoint.com,1,2",
                    displayName: "Marketing",
                    description: "Marketing team site",
                    webUrl: "https://contoso.sharepoint.com/sites/marketing",
                  },
                },
              ],
            },
          ],
        },
      ],
    });

    expect(page.hasMore).toBe(true);
    expect(page.consumedHits).toBe(1);
    expect(page.total).toBe(42);
    expect(page.sites).toEqual([
      {
        id: "contoso.sharepoint.com,1,2",
        displayName: "Marketing",
        description: "Marketing team site",
        webUrl: "https://contoso.sharepoint.com/sites/marketing",
      },
    ]);
  });

  it("de-duplicates hits that share a site id", () => {
    const hit = {
      resource: {
        id: "site-1",
        displayName: "One",
        webUrl: "https://contoso.sharepoint.com/sites/one",
      },
    };
    const page = parseSiteSearchResponse({
      value: [{ hitsContainers: [{ hits: [hit, hit], moreResultsAvailable: false }] }],
    });

    expect(page.sites).toHaveLength(1);
    expect(page.hasMore).toBe(false);
    // Both raw hits were consumed even though only one site survived.
    expect(page.consumedHits).toBe(2);
  });

  it("skips hits without an id or webUrl", () => {
    const page = parseSiteSearchResponse({
      value: [
        {
          hitsContainers: [
            {
              hits: [
                { resource: { displayName: "No id", webUrl: "https://contoso.sharepoint.com" } },
                { resource: { id: "site-2", displayName: "No url" } },
              ],
            },
          ],
        },
      ],
    });

    expect(page.sites).toEqual([]);
    // Filtered hits still count towards the pagination offset.
    expect(page.consumedHits).toBe(2);
  });

  it("reports consumedHits as the raw hit count, not the filtered site count", () => {
    const valid = (id: string) => ({
      resource: { id, displayName: id, webUrl: `https://contoso.sharepoint.com/sites/${id}` },
    });
    const page = parseSiteSearchResponse({
      value: [
        {
          hitsContainers: [
            {
              hits: [
                valid("a"),
                { resource: { displayName: "no id", webUrl: "https://contoso.sharepoint.com" } },
                valid("b"),
                { resource: { id: "no-url", displayName: "no url" } },
                valid("a"),
              ],
              moreResultsAvailable: true,
            },
          ],
        },
      ],
    });

    expect(page.sites.map((item) => item.id)).toEqual(["a", "b"]);
    expect(page.consumedHits).toBe(5);
  });

  it("returns an empty page for malformed payloads", () => {
    expect(parseSiteSearchResponse(undefined)).toEqual({
      sites: [],
      hasMore: false,
      consumedHits: 0,
    });
    expect(parseSiteSearchResponse({ value: [] })).toEqual({
      sites: [],
      hasMore: false,
      consumedHits: 0,
    });
  });
});

describe("mapSearchHitToSite", () => {
  it("falls back to the hit id and the webUrl when displayName is missing", () => {
    const site = mapSearchHitToSite({
      hitId: "fallback-id",
      resource: { webUrl: "https://contoso.sharepoint.com/sites/fallback" },
    });

    expect(site).toEqual({
      id: "fallback-id",
      displayName: "https://contoso.sharepoint.com/sites/fallback",
      webUrl: "https://contoso.sharepoint.com/sites/fallback",
      description: undefined,
    });
  });
});

describe("mergeSitePages", () => {
  it("appends new items and drops duplicates", () => {
    const merged = mergeSitePages(
      [{ id: "a" }, { id: "b" }],
      [{ id: "b" }, { id: "c" }],
    );

    expect(merged.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });

  it("returns the original array when nothing is appended", () => {
    const existing = [{ id: "a" }];
    expect(mergeSitePages(existing, [])).toBe(existing);
  });
});

describe("isThrottlingError", () => {
  it("detects HTTP 429 responses", () => {
    expect(isThrottlingError({ statusCode: 429 })).toBe(true);
    expect(isThrottlingError({ status: 429 })).toBe(true);
    expect(isThrottlingError({ statusCode: 500 })).toBe(false);
    expect(isThrottlingError(new Error("boom"))).toBe(false);
  });
});
