import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Version } from '@microsoft/sp-core-library';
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

  protected onDispose(): void {
    // Scrollbars stay neutral on every tenant; never map the theme palette
    // onto the scrollbar CSS variables (it made them teal in branded tenants).
    this.domElement.classList.remove(showcaseSpaRootClass);
    this._root?.unmount();
    this._root = undefined;
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }
}
