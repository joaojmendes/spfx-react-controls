import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Version } from '@microsoft/sp-core-library';
import type { IReadonlyTheme } from '@microsoft/sp-component-base';
import { SPPermission } from '@microsoft/sp-page-context';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { ShowcaseSpa } from './ShowcaseSpa';
import { showcaseSpaRootClass } from './showcaseSpaStyles';

type IShowcaseSpaWebPartProps = Record<string, never>;

export default class ShowcaseSpaWebPart extends BaseClientSideWebPart<IShowcaseSpaWebPartProps> {
  private _root: Root | undefined;

  public render(): void {
    if (!this._root) {
      this._root = createRoot(this.domElement);
    }

    this._root.render(
      React.createElement(ShowcaseSpa, {
        context: this.context,
        hostElement: this.domElement,
        securityTrimmedPermission: SPPermission.manageWeb,
      }),
    );
  }

  protected onInit(): Promise<void> {
    this.domElement.classList.add(showcaseSpaRootClass);
    return Promise.resolve();
  }

  protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
    if (!currentTheme) return;

    const root = document.documentElement;
    const thumb =
      currentTheme.palette?.themePrimary ??
      currentTheme.semanticColors?.link;
    const thumbHover =
      currentTheme.palette?.themeDark ??
      currentTheme.semanticColors?.linkHovered;
    const track =
      currentTheme.palette?.neutralLighterAlt ??
      currentTheme.semanticColors?.bodyBackground;

    if (thumb) {
      root.style.setProperty('--spfx-showcase-scrollbar-thumb', thumb);
    } else {
      root.style.removeProperty('--spfx-showcase-scrollbar-thumb');
    }
    if (thumbHover) {
      root.style.setProperty('--spfx-showcase-scrollbar-thumb-hover', thumbHover);
    } else {
      root.style.removeProperty('--spfx-showcase-scrollbar-thumb-hover');
    }
    if (track) {
      root.style.setProperty('--spfx-showcase-scrollbar-track', track);
    } else {
      root.style.removeProperty('--spfx-showcase-scrollbar-track');
    }
  }

  protected onDispose(): void {
    document.documentElement.style.removeProperty(
      '--spfx-showcase-scrollbar-thumb',
    );
    document.documentElement.style.removeProperty(
      '--spfx-showcase-scrollbar-thumb-hover',
    );
    document.documentElement.style.removeProperty(
      '--spfx-showcase-scrollbar-track',
    );
    this.domElement.classList.remove(showcaseSpaRootClass);
    this._root?.unmount();
    this._root = undefined;
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }
}
