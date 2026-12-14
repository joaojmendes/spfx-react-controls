// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Converts a Blob into its base64 data URL form.
 *
 * Migrated verbatim from the source widget (`m365-widgets`
 * `useUtils.blobToBase64`): the result's base64 payload is validated with
 * `atob` and a missing/invalid payload resolves to `undefined`.
 */
export const blobToBase64 = (blob: Blob): Promise<string | undefined> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      try {
        const result = reader.result as string;
        if (result?.startsWith('data:')) {
          // Validate base64 format
          const base64Part = result.split(',')[1];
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