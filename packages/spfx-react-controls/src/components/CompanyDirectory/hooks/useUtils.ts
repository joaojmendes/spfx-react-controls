import { tokens } from "@fluentui/react-components";
import { useCallback } from "react";
import { useIndexedDBCache } from '../../../hooks/useIndexedDB';

interface IUserColorCache {
  [userId: string]: string;
}

/**
 * Interface for parsed AI response
 */
export interface IParsedAIResponse {
  filter: string;
  description: string;
}

export interface IUtils {
  generateColorForManagers: (aadUserId: string) => Promise<string>;
  clearUserColors: () => Promise<void>;
  calculatePageSizeFromHeight: (height: number, itemHeight: number) => number;
  parseAIResponse: (results: string) => IParsedAIResponse;
  sanitizeUserData: <T>(data: T) => T;
  blobToBase64: (blob: Blob) => Promise<string | undefined>;
}

export const useUtils = (): IUtils => {
  const { getCachedData, setCachedData, clearCache } =
    useIndexedDBCache<IUserColorCache>({ maxAgeMs: 7 * 24 * 60 * 60 * 1000 });

 const blobToBase64 = (blob: Blob): Promise<string | undefined> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      try {
        const result = reader.result as string;
        if (result?.startsWith("data:")) {
          const base64Part = result.split(",")[1];
          if (base64Part) {
            atob(base64Part); // Test if valid base64
            resolve(result);
          } else {
            resolve(undefined);
          }
        } else {
          resolve(undefined);
        }
      } catch {
        resolve(undefined);
      }
    };
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(blob);
  });
};

 const sanitizeUserData = <T>(data: T): T => {
  if (!data || typeof data !== "object") {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(sanitizeUserData) as T;
  }

  const sanitized = { ...data } as Record<string, unknown>;

  if (sanitized.photoUrl) {
    try {
      if (
        typeof sanitized.photoUrl === "string" &&
        sanitized.photoUrl.startsWith("data:")
      ) {
        const base64Part = sanitized.photoUrl.split(",")[1];
        if (base64Part) {
          atob(base64Part);
        }
      }
    } catch {
      console.warn(
        "Removing invalid photoUrl from user data to prevent decode errors"
      );
      delete sanitized.photoUrl;
    }
  }

  Object.keys(sanitized).forEach((key) => {
    if (sanitized[key] && typeof sanitized[key] === "object") {
      sanitized[key] = sanitizeUserData(sanitized[key]);
    }
  });

  return sanitized as T;
};

 const parseAIResponse = (results: string): IParsedAIResponse => {
  if (!results || typeof results !== "string" || !results.trim()) {
    return {
      filter: "",
      description: "",
    };
  }

  try {
    let cleanResponse = results.trim();

    const prefixes = ["json", "javascript", "js"];
    for (const prefix of prefixes) {
      if (cleanResponse.toLowerCase().startsWith(prefix)) {
        cleanResponse = cleanResponse.substring(prefix?.length).trim();
      }
    }

    cleanResponse = cleanResponse
      .replace(/^```[\w]*\n?/, "")
      .replace(/\n?```$/, "");

    const jsonMatch = cleanResponse.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      cleanResponse = jsonMatch[0];
    }

    const parsed = JSON.parse(cleanResponse);
    return {
      filter: parsed.filter || cleanResponse,
      description: parsed.description || "your search criteria",
    };
  } catch {
    return {
      filter: results,
      description: "your search criteria",
    };
  }
};

  const managerColors = [
    tokens.colorPaletteBerryBackground3,
    tokens.colorPaletteBlueBackground2,
    tokens.colorPaletteGreenBackground3,
    tokens.colorPaletteDarkOrangeBackground3,
    tokens.colorPaletteRedBackground3,
    tokens.colorPalettePurpleBackground2,
    tokens.colorPaletteTealBackground2,
    tokens.colorPaletteMagentaBackground2,
    tokens.colorPaletteBeigeBorderActive,
    tokens.colorPaletteLilacBorderActive,
    tokens.colorPaletteDarkOrangeBorderActive,
    tokens.colorPaletteRedBorderActive,
    tokens.colorPalettePurpleBorderActive,
    tokens.colorPaletteTealBorderActive,
    tokens.colorPaletteMagentaBorderActive,
    tokens.colorPaletteBeigeBorderActive,
    tokens.colorPaletteLilacBorderActive,
    tokens.colorPaletteDarkOrangeBorderActive,
    tokens.colorPaletteRedBorderActive,
    tokens.colorPalettePurpleBorderActive,
    tokens.colorPaletteTealBorderActive,
  ];

  const generateColorForManagers = useCallback(
    async (aadUserId: string): Promise<string> => {
      if (!aadUserId) return tokens.colorNeutralBackground1;

      const cacheKey = "user-colors-map";

      try {
        let colorMappings = await getCachedData(cacheKey);
        if (!colorMappings) {
          colorMappings = {};
        }

        if (colorMappings[aadUserId]) {
          return colorMappings[aadUserId];
        }

        const usedColors = Object.values(colorMappings);

        let availableColor: string;
        const availableColors = managerColors.filter(
          (color) => !usedColors.includes(color)
        );

        if (availableColors.length > 0) {
          availableColor = availableColors[0];
        } else {
          const userCount = Object.keys(colorMappings).length;
          availableColor = managerColors[userCount % managerColors.length];
        }

        colorMappings[aadUserId] = availableColor;
        await setCachedData(cacheKey, colorMappings);

        return availableColor;
      } catch (error) {
        console.error("Error managing user colors cache:", error);
        const randomIndex = Math.floor(Math.random() * managerColors.length);
        return managerColors[randomIndex];
      }
    },
    [managerColors]
  );

  const clearUserColors = useCallback(async (): Promise<void> => {
    try {
      await clearCache();
    } catch (error) {
      console.error("Error clearing user colors cache:", error);
    }
  }, [clearCache]);

  const calculatePageSizeFromHeight = useCallback(
    (height: number, itemHeight: number): number => {
      return Math.floor(height / itemHeight);
    },
    []
  );

  return {
    generateColorForManagers,
    clearUserColors,
    calculatePageSizeFromHeight,
    parseAIResponse,
    sanitizeUserData,
    blobToBase64
  };
};
