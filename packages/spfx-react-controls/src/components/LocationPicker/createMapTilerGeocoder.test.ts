import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAPTILER_SEARCH_TYPES,
  createMapTilerGeocoder,
} from "./createMapTilerGeocoder";

describe("createMapTilerGeocoder", () => {
  it("searches addresses with the MapTiler JSON endpoint", async () => {
    const requestedUrls: string[] = [];
    const fetchImpl: typeof fetch = async (input) => {
      requestedUrls.push(String(input));
      return new Response(
        JSON.stringify({
          features: [
            {
              id: "place.1",
              text: "Lisbon",
              place_name: "Lisbon, Portugal",
              place_type: ["place"],
              center: [-9.1393, 38.7223],
              bbox: [-9.3, 38.6, -8.9, 38.9],
              context: [
                { id: "country.1", text: "Portugal", short_code: "pt" },
              ],
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };
    const geocoder = createMapTilerGeocoder({
      apiKey: "demo-key",
      country: "pt",
      language: "en",
      fetchImpl,
    });

    const results = await geocoder.search("Lisbon, Portugal");

    expect(requestedUrls).toHaveLength(1);
    const requestUrl = new URL(requestedUrls[0]);
    expect(requestUrl.pathname).toBe(
      "/geocoding/Lisbon%2C%20Portugal.json",
    );
    expect(requestUrl.searchParams.get("key")).toBe("demo-key");
    expect(requestUrl.searchParams.get("country")).toBe("pt");
    expect(requestUrl.searchParams.get("language")).toBe("en");
    expect(requestUrl.searchParams.get("types")?.split(",")).toEqual([
      ...DEFAULT_MAPTILER_SEARCH_TYPES,
    ]);
    expect(results).toEqual([
      {
        id: "place.1",
        label: "Lisbon, Portugal",
        coordinates: [-9.1393, 38.7223],
        bbox: [-9.3, 38.6, -8.9, 38.9],
        zoom: 9,
        address: {
          formatted: "Lisbon, Portugal",
          name: "Lisbon",
          country: "Portugal",
          countryCode: "PT",
        },
      },
    ]);
  });

  it("uses the JSON endpoint for reverse geocoding", async () => {
    let requestedUrl = "";
    const fetchImpl: typeof fetch = async (input) => {
      requestedUrl = String(input);
      return new Response(
        JSON.stringify({
          features: [
            {
              text: "Avenida da Liberdade",
              place_name: "Avenida da Liberdade, Lisbon, Portugal",
              center: [-9.145, 38.72],
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };
    const geocoder = createMapTilerGeocoder({
      apiKey: "demo-key",
      fetchImpl,
    });

    await geocoder.reverseGeocode?.([-9.145, 38.72]);

    expect(requestedUrl).toContain("/geocoding/-9.145,38.72.json?");
  });

  it("returns named points of interest in complex place searches", async () => {
    const query = "Escola secundaria de Paredes, Paredes, Porto";
    const requestedUrls: string[] = [];
    const fetchImpl: typeof fetch = async (input) => {
      requestedUrls.push(String(input));
      return new Response(
        JSON.stringify({
          features: [
            {
              id: "poi.27253819",
              text: "Escola Secundária de Paredes",
              place_name:
                "Escola Secundária de Paredes, Rua António Araújo 349, 4580-045 Paredes, Portugal",
              place_type: ["poi"],
              center: [-8.334771020183894, 41.20187858005732],
              bbox: [-8.335, 41.201, -8.334, 41.202],
              properties: {
                country_code: "pt",
                feature_tags: {
                  "addr:street": "Rua António Araújo",
                  "addr:postcode": "4580-045",
                  "addr:city": "Paredes",
                },
              },
              context: [
                {
                  id: "country.2",
                  text: "Portugal",
                  short_code: "pt",
                },
              ],
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };
    const geocoder = createMapTilerGeocoder({
      apiKey: "demo-key",
      language: "pt",
      fetchImpl,
    });

    const results = await geocoder.search(query);

    expect(
      new URL(requestedUrls[0]).searchParams.get("types")?.split(","),
    ).toContain("poi");
    expect(results[0]).toEqual(
      expect.objectContaining({
        label:
          "Escola Secundária de Paredes, Rua António Araújo 349, 4580-045 Paredes, Portugal",
        coordinates: [-8.334771020183894, 41.20187858005732],
        address: expect.objectContaining({
          name: "Escola Secundária de Paredes",
          street: "Rua António Araújo",
          postalCode: "4580-045",
          city: "Paredes",
          country: "Portugal",
          countryCode: "PT",
        }),
      }),
    );
  });

  it("supports an explicit search-type override", async () => {
    let requestedUrl = "";
    const fetchImpl: typeof fetch = async (input) => {
      requestedUrl = String(input);
      return new Response(JSON.stringify({ features: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };
    const geocoder = createMapTilerGeocoder({
      apiKey: "demo-key",
      types: ["poi", "address"],
      fetchImpl,
    });

    await geocoder.search("school");

    expect(new URL(requestedUrl).searchParams.get("types")).toBe("poi,address");
  });

  it("surfaces non-successful MapTiler responses", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response("", { status: 403, statusText: "Forbidden" });
    const geocoder = createMapTilerGeocoder({
      apiKey: "invalid",
      fetchImpl,
    });

    await expect(geocoder.search("Lisbon")).rejects.toThrow(
      "MapTiler geocoding failed with status 403",
    );
  });
});
