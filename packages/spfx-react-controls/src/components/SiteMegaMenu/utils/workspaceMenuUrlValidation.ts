import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { IWorkspaceMenuLinkConfig } from '../models/IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuLinkImageConfig } from '../models/IWorkspaceMenuLinkImageConfig';
import type { IWorkspaceMenuUrlValidationIssue } from '../models/IWorkspaceMenuUrlValidationIssue';
import type { IWorkspaceMenuUrlValidationResult } from '../models/IWorkspaceMenuUrlValidationResult';
import type { WorkspaceMenuUrlKind } from '../models/WorkspaceMenuUrlKind';
import type { WorkspaceMenuUrlValidationCode } from '../models/WorkspaceMenuUrlValidationCode';
export type { IWorkspaceMenuUrlValidationIssue } from '../models/IWorkspaceMenuUrlValidationIssue';
export type { IWorkspaceMenuUrlValidationResult } from '../models/IWorkspaceMenuUrlValidationResult';
export type { WorkspaceMenuUrlKind } from '../models/WorkspaceMenuUrlKind';
export type { WorkspaceMenuUrlValidationCode } from '../models/WorkspaceMenuUrlValidationCode';

const VALIDATION_BASE_URL = 'https://workspace-menu.invalid/';
const NAVIGATION_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const IMAGE_PROTOCOLS = new Set(['http:', 'https:']);

const containsControlCharacter = (value: string): boolean => {
  for (let index = 0; index < value.length; index += 1) {
    const characterCode = value.charCodeAt(index);
    if (characterCode <= 31 || (characterCode >= 127 && characterCode <= 159)) return true;
  }
  return false;
};

const invalidResult = (
  code: WorkspaceMenuUrlValidationCode,
): IWorkspaceMenuUrlValidationResult => ({ isValid: false, code });

const validateWorkspaceMenuUrl = (
  value: string | undefined,
  allowedProtocols: ReadonlySet<string>,
): IWorkspaceMenuUrlValidationResult => {
  const normalizedValue = value?.trim();
  if (!normalizedValue) return { isValid: true };

  if (containsControlCharacter(normalizedValue) || normalizedValue.includes('\\')) {
    return invalidResult('control-characters');
  }

  if (normalizedValue.startsWith('//')) {
    return invalidResult('protocol-relative-url');
  }

  try {
    const parsedUrl = new URL(normalizedValue, VALIDATION_BASE_URL);
    if (!allowedProtocols.has(parsedUrl.protocol.toLocaleLowerCase())) {
      return invalidResult('unsafe-protocol');
    }
  } catch {
    return invalidResult('malformed-url');
  }

  return { isValid: true, normalizedValue };
};

export const validateWorkspaceMenuNavigationTarget = (
  value?: string,
): IWorkspaceMenuUrlValidationResult => validateWorkspaceMenuUrl(value, NAVIGATION_PROTOCOLS);

export const validateWorkspaceMenuImageSource = (
  value?: string,
): IWorkspaceMenuUrlValidationResult => validateWorkspaceMenuUrl(value, IMAGE_PROTOCOLS);

export const resolveSafeWorkspaceMenuNavigationTarget = (
  value?: string,
): string | undefined => {
  const result = validateWorkspaceMenuNavigationTarget(value);
  return result.isValid ? result.normalizedValue : undefined;
};

export const resolveSafeWorkspaceMenuImageSource = (
  value?: string,
): string | undefined => {
  const result = validateWorkspaceMenuImageSource(value);
  return result.isValid ? result.normalizedValue : undefined;
};

const appendValidationIssue = (
  issues: IWorkspaceMenuUrlValidationIssue[],
  kind: WorkspaceMenuUrlKind,
  path: string,
  value: string | undefined,
): void => {
  const result = kind === 'navigation'
    ? validateWorkspaceMenuNavigationTarget(value)
    : validateWorkspaceMenuImageSource(value);

  if (result.isValid || !value || !result.code) return;
  issues.push({ kind, path, value, code: result.code });
};

const validateImage = (
  issues: IWorkspaceMenuUrlValidationIssue[],
  image: IWorkspaceMenuLinkImageConfig | undefined,
  path: string,
): void => {
  if (image) appendValidationIssue(issues, 'image', `${path}.url`, image.url);
};

const validateLink = (
  issues: IWorkspaceMenuUrlValidationIssue[],
  link: IWorkspaceMenuLinkConfig,
  path: string,
): void => {
  appendValidationIssue(issues, 'navigation', `${path}.href`, link.href);
  validateImage(issues, link.image, `${path}.image`);
};

export const validateWorkspaceMenuConfigUrls = (
  config: IWorkspaceMenuConfig,
): IWorkspaceMenuUrlValidationIssue[] => {
  const issues: IWorkspaceMenuUrlValidationIssue[] = [];

  validateImage(issues, config.brand?.image, 'brand.image');

  (config.actions ?? []).forEach((action, actionIndex) => {
    validateLink(issues, action, `actions[${actionIndex}]`);
  });

  (config.tools ?? []).forEach((tool, toolIndex) => {
    appendValidationIssue(issues, 'navigation', `tools[${toolIndex}].linkUrl`, tool.linkUrl);
    appendValidationIssue(issues, 'image', `tools[${toolIndex}].imageUrl`, tool.imageUrl);
  });

  config.items.forEach((item, itemIndex) => {
    const itemPath = `items[${itemIndex}]`;
    validateLink(issues, item, itemPath);

    (item.items ?? []).forEach((link, linkIndex) => {
      validateLink(issues, link, `${itemPath}.items[${linkIndex}]`);
    });

    (item.panelFooterButtons ?? []).forEach((button, buttonIndex) => {
      validateLink(issues, button, `${itemPath}.panelFooterButtons[${buttonIndex}]`);
    });

    (item.sections ?? []).forEach((section, sectionIndex) => {
      section.items.forEach((link, linkIndex) => {
        validateLink(
          issues,
          link,
          `${itemPath}.sections[${sectionIndex}].items[${linkIndex}]`,
        );
      });
    });
  });

  return issues;
};

export class WorkspaceMenuUrlValidationError extends Error {
  public readonly issues: readonly IWorkspaceMenuUrlValidationIssue[];

  public constructor(issues: readonly IWorkspaceMenuUrlValidationIssue[]) {
    super('The menu configuration contains unsafe URLs.');
    Object.setPrototypeOf(this, WorkspaceMenuUrlValidationError.prototype);
    this.name = 'WorkspaceMenuUrlValidationError';
    this.issues = issues;
  }
}

export const assertWorkspaceMenuConfigUrlsAreSafe = (
  config: IWorkspaceMenuConfig,
): void => {
  const issues = validateWorkspaceMenuConfigUrls(config);
  if (issues.length > 0) throw new WorkspaceMenuUrlValidationError(issues);
};
