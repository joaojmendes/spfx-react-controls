// Ported verbatim from @spteck/m365-widgets localization/utils.ts
// (formatLocalizationString). The target library does not export an
// equivalent, so the private Service Health widget keeps its own copy.

export function formatLocalizationString(
  template: string,
  ...values: Array<string | number>
): string {
  return template.replace(/\{(\d+)\}/g, (_match, index: string) => {
    const value = values[Number(index)];
    return value === undefined ? '' : String(value);
  });
}