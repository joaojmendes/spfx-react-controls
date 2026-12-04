// @vitest-environment happy-dom

import { describe, expect, it } from "vitest";
import {
  PEOPLE_PICKER_DISCOVERY_QUERY,
  buildPeopleFilter,
  buildPeopleSearchRequestBody,
  buildUserPhotoUrl,
  isThrottlingError,
  mapGraphUserToPerson,
  mapSearchHitToPerson,
  mergePeoplePages,
  parsePeopleSearchResponse,
} from "./PeoplePicker.helpers";

describe("buildPeopleSearchRequestBody", () => {
  it("targets the person entity type with from/size pagination", () => {
    const body = buildPeopleSearchRequestBody("adele", 25, 25);

    expect(body.requests).toHaveLength(1);
    expect(body.requests[0]).toMatchObject({
      entityTypes: ["person"],
      query: { queryString: "adele" },
      from: 25,
      size: 25,
    });
  });

  it("falls back to the discovery query when the search text is blank", () => {
    expect(
      buildPeopleSearchRequestBody("   ", 0, 25).requests[0].query.queryString,
    ).toBe(PEOPLE_PICKER_DISCOVERY_QUERY);
  });

  it("never sends a negative offset or a zero page size", () => {
    const body = buildPeopleSearchRequestBody("x", -10, 0);
    expect(body.requests[0].from).toBe(0);
    expect(body.requests[0].size).toBe(1);
  });
});

describe("parsePeopleSearchResponse", () => {
  it("maps hits to people and reports moreResultsAvailable", () => {
    const page = parsePeopleSearchResponse({
      value: [
        {
          hitsContainers: [
            {
              total: 42,
              moreResultsAvailable: true,
              hits: [
                {
                  hitId: "person-1",
                  resource: {
                    id: "person-1",
                    displayName: "Adele Vance",
                    mail: "adelev@contoso.com",
                    jobTitle: "Retail Manager",
                    department: "Retail",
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
    expect(page.people).toEqual([
      {
        id: "person-1",
        displayName: "Adele Vance",
        mail: "adelev@contoso.com",
        userPrincipalName: undefined,
        jobTitle: "Retail Manager",
        department: "Retail",
        webUrl: undefined,
      },
    ]);
  });

  it("de-duplicates hits that share a person id", () => {
    const hit = {
      resource: {
        id: "person-1",
        displayName: "One",
        mail: "one@contoso.com",
      },
    };
    const page = parsePeopleSearchResponse({
      value: [
        { hitsContainers: [{ hits: [hit, hit], moreResultsAvailable: false }] },
      ],
    });

    expect(page.people).toHaveLength(1);
    expect(page.hasMore).toBe(false);
    // Both raw hits were consumed even though only one person survived.
    expect(page.consumedHits).toBe(2);
  });

  it("skips hits without an id or display name", () => {
    const page = parsePeopleSearchResponse({
      value: [
        {
          hitsContainers: [
            {
              hits: [
                { resource: { displayName: "No id" } },
                { resource: { id: "person-2" } },
              ],
            },
          ],
        },
      ],
    });

    expect(page.people).toEqual([]);
    // Filtered hits still count towards the pagination offset.
    expect(page.consumedHits).toBe(2);
  });

  it("returns an empty page for malformed payloads", () => {
    expect(parsePeopleSearchResponse(undefined)).toEqual({
      people: [],
      hasMore: false,
      consumedHits: 0,
    });
    expect(parsePeopleSearchResponse({ value: [] })).toEqual({
      people: [],
      hasMore: false,
      consumedHits: 0,
    });
  });
});

describe("mapSearchHitToPerson", () => {
  it("falls back to the hit id and first e-mail when fields are missing", () => {
    const personItem = mapSearchHitToPerson({
      hitId: "fallback-id",
      resource: {
        emailAddresses: ["fallback@contoso.com"],
      },
    });

    expect(personItem).toEqual({
      id: "fallback-id",
      displayName: "fallback@contoso.com",
      mail: "fallback@contoso.com",
      userPrincipalName: undefined,
      jobTitle: undefined,
      department: undefined,
      webUrl: undefined,
    });
  });

  it("reads the address from an object-shaped e-mail entry", () => {
    const personItem = mapSearchHitToPerson({
      resource: {
        id: "person-1",
        displayName: "Megan Bowen",
        emailAddresses: [{ address: "meganb@contoso.com" }],
      },
    });

    expect(personItem?.mail).toBe("meganb@contoso.com");
  });
});

describe("mergePeoplePages", () => {
  it("appends new items and drops duplicates", () => {
    const merged = mergePeoplePages(
      [{ id: "a" }, { id: "b" }],
      [{ id: "b" }, { id: "c" }],
    );

    expect(merged.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });

  it("returns the original array when nothing is appended", () => {
    const existing = [{ id: "a" }];
    expect(mergePeoplePages(existing, [])).toBe(existing);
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

describe("buildPeopleFilter", () => {
  it("returns undefined for a blank query (default discovery)", () => {
    expect(buildPeopleFilter("   ")).toBeUndefined();
  });

  it("builds an OData startswith filter over name, mail and UPN", () => {
    expect(buildPeopleFilter("joa")).toBe(
      "startswith(displayName,'joa') or startswith(mail,'joa') or startswith(userPrincipalName,'joa')",
    );
  });

  it("escapes single quotes", () => {
    expect(buildPeopleFilter("o'brien")).toContain("o''brien");
  });
});

describe("mapGraphUserToPerson", () => {
  it("maps a /users item", () => {
    expect(
      mapGraphUserToPerson({
        id: "user-1",
        displayName: "Joao Mendes",
        mail: "joao@contoso.com",
        userPrincipalName: "joao@contoso.com",
        jobTitle: "Developer",
        department: "Engineering",
      }),
    ).toEqual({
      id: "user-1",
      displayName: "Joao Mendes",
      mail: "joao@contoso.com",
      userPrincipalName: "joao@contoso.com",
      jobTitle: "Developer",
      department: "Engineering",
      webUrl: undefined,
    });
  });

  it("skips items without an id or display name", () => {
    expect(mapGraphUserToPerson({ displayName: "No id" })).toBeUndefined();
    expect(mapGraphUserToPerson({ id: "x" })).toBeUndefined();
  });
});

describe("buildUserPhotoUrl", () => {
  it("builds a SharePoint userphoto URL from the web absolute URL and UPN", () => {
    expect(
      buildUserPhotoUrl(
        "https://contoso.sharepoint.com/sites/intranet/",
        "joao@contoso.com",
      ),
    ).toBe(
      "https://contoso.sharepoint.com/sites/intranet/_layouts/15/userphoto.aspx?size=M&accountname=joao%40contoso.com",
    );
  });

  it("returns undefined when the web URL or account name is missing", () => {
    expect(buildUserPhotoUrl(undefined, "joao@contoso.com")).toBeUndefined();
    expect(buildUserPhotoUrl("https://contoso.sharepoint.com", "")).toBeUndefined();
  });
});
