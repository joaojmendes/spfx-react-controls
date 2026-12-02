import type { ITreeControlNode } from "../TreeControl";
import type { ITaxonomyPickerPageItem } from "../TaxonomyPicker";
import { toTaxonomyPickerTerm } from "../TaxonomyPicker";
import type { TermSetNavigationTerm } from "./ITermSetNavigationProps";

export const getTermSetNavigationTerm = (
  node: ITreeControlNode,
  termSetId: string,
): TermSetNavigationTerm | undefined => {
  const data = node.data as ITaxonomyPickerPageItem | undefined;
  if (!data) return undefined;

  return toTaxonomyPickerTerm({ ...data, termSetId });
};

export const getTermSetNavigationActionLabel = (
  contextMenuAriaLabel: string,
  termName: string,
): string => `${contextMenuAriaLabel}: ${termName}`;
