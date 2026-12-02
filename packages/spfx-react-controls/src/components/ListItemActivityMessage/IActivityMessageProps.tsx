import { BaseComponentContext } from "@microsoft/sp-component-base";

export interface IActivityMessageProps {
    siteId: string;
    listId: string;
    itemId: string;
    currentUserEmail: string;
    strings?: { [key: string]: string; };
    /**
     * SPFx context override. Defaults to SPFxControlsProvider.
     */
    context?: BaseComponentContext;
}
