/* eslint-disable @typescript-eslint/no-floating-promises */
import { useEffect, useState } from "react";

import { data } from "./data";
import { useLogging } from "../../hooks/useLogging";

/**
 * Geocodes countries one-by-one with a delay to avoid rate-limits.
 */
export function useGeocodedCountries(
  countries: data[]
): data[] {
  const [result, setResult] = useState<data[]>([]);
  const { warn } = useLogging();

  useEffect(() => {
    let active = true;
    (async () => {
      const out: data[] = [];

      for (const c of countries) {
        const key = `coords-${c.id}`;
        const cached = localStorage.getItem(key);
        if (cached) {
          out.push({ ...c, coordinates: JSON.parse(cached) });
        } else {
          try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
              c.name
            )}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (data[0]) {
              const coords: [number, number] = [
                parseFloat(data[0].lon),
                parseFloat(data[0].lat),
              ];
              localStorage.setItem(key, JSON.stringify(coords));
              out.push({ ...c, coordinates: coords });
            }
          } catch (e) {
            warn(`Failed to geocode ${c.name}:`, e);
            // skip on error
          }
          // Wait 1s between calls
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      if (active) setResult(out);
    })();

    return () => {
      active = false;
    };
  }, [countries]);

  return result;
}
