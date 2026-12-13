// @vitest-environment happy-dom
// Copyright (c) 2026 João Mendes. Licensed under the MIT License.

import * as React from "react";
import { createRoot } from "react-dom/client";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { expect, it, vi } from "vitest";
import type { IPeoplePickerProps } from "../PeoplePicker/IPeoplePickerProps";
import { OrganizationChart } from "./OrganizationChart";

const picker = vi.hoisted(() => ({
  searchPeople: undefined as IPeoplePickerProps["searchPeople"],
}));

vi.mock("../../people-picker", () => ({
  PeoplePicker: ({ searchPeople }: IPeoplePickerProps) => {
    picker.searchPeople = searchPeople;
    return null;
  },
}));

vi.mock("../../hooks/useOrganizationChartData", () => ({
  useOrganizationChartData: () => ({ managers: [], selectUser: async () => {} }),
}));

vi.mock("./RenderDirectReports", () => ({ RenderDirectReports: () => null }));
vi.mock("./RenderPeers", () => ({ RenderPeers: () => null }));
vi.mock("./RenderManagers", () => ({ RenderManagers: () => null }));
vi.mock("./RenderSelectedUser", () => ({ RenderSelectedUser: () => null }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it("browses 10,000 users one Graph page at a time through the OrganizationChart picker", async () => {
  const size = 20;
  const users = Array.from({ length: 10_000 }, (_, index) => ({
    id: `user-${index}`,
    displayName: `User ${index}`,
    userPrincipalName: `user-${index}@example.com`,
  }));
  const links = new Map<string, number>();
  const requests: { path: string; top?: number; filter?: string }[] = [];
  const client = {
    api(path: string) {
      let top: number | undefined;
      let filter: string | undefined;
      const request = {
        select: () => request,
        count: () => request,
        top(value: number) {
          top = value;
          return request;
        },
        filter(value: string) {
          filter = value;
          return request;
        },
        async get() {
          requests.push({ path, top, filter });
          const start = path === "/users" ? 0 : links.get(path);
          if (start === undefined) throw new Error(`Unexpected Graph path: ${path}`);
          const end = start + (top ?? size);
          const nextLink = end < users.length
            ? `https://graph.microsoft.com/v1.0/users?$skiptoken=opaque%2B${end}%3D`
            : undefined;
          if (nextLink) links.set(nextLink, end);

          return {
            value: users.slice(start, end),
            "@odata.nextLink": nextLink,
            "@odata.count": users.length,
          };
        },
      };
      return request;
    },
  };
  const graphClient = vi.fn(async () => client);
  const context = {
    msGraphClientFactory: { getClient: graphClient },
    pageContext: { web: { absoluteUrl: "https://example.sharepoint.com" } },
  } as unknown as BaseComponentContext;
  const host = document.createElement("div");
  const root = createRoot(host);

  try {
    await React.act(async () => root.render(<OrganizationChart context={context} />));
    const searchPeople = picker.searchPeople;
    if (!searchPeople) throw new Error("The organization chart picker did not render");

    const seen: string[] = [];
    let hasMore = true;
    for (let from = 0; hasMore; from += size) {
      expect(from).toBeLessThan(users.length);
      const page = await searchPeople("", from, size);
      expect(requests).toHaveLength(from / size + 1);
      expect(page.people).toHaveLength(size);
      expect(page.consumedHits).toBe(size);
      expect(page.total).toBe(users.length);
      seen.push(...page.people.map(({ id }) => id));
      hasMore = page.hasMore;
    }

    expect(seen).toEqual(users.map(({ id }) => id));
    expect(requests).toEqual([
      { path: "/users", top: size },
      ...Array.from(links.keys(), (path) => ({ path })),
    ]);
    expect(graphClient).toHaveBeenCalledTimes(500);

    const search = await searchPeople("User", 0, size);
    expect(search.hasMore).toBe(false);
    expect(requests.at(-1)).toMatchObject({
      path: "/users",
      top: size,
      filter: "startswith(displayName,'User') or startswith(userPrincipalName,'User') or startswith(mail,'User')",
    });

    await searchPeople("", 0, size);
    expect(requests.at(-1)).toEqual({ path: "/users", top: size });
  } finally {
    await React.act(async () => root.unmount());
    picker.searchPeople = undefined;
  }
});
