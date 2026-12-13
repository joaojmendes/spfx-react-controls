import * as markdown from 'markdown-it';

import { AdaptiveCard } from 'adaptivecards';
import { BaseComponentContext } from "@microsoft/sp-component-base";
import { IAdaptiveCardHostEvaluationContext } from './models/IAdaptiveCardHostEvaluationContext';
import { IEvaluationContext } from 'adaptivecards-templating/lib/template-engine';
import { Theme } from '@fluentui/react-components';

export const initProcessMarkdown = (onError?: (message: string, error?: Error) => void): void => {
    if (!AdaptiveCard.onProcessMarkdown) {
        AdaptiveCard.onProcessMarkdown = (text, result) => {
            result.outputHtml = new markdown.default().render(text);
            result.didProcess = true;

            try {
                result.outputHtml = new markdown.default().render(text);
                result.didProcess = true;
            } catch (error) {
                if (onError) {
                    onError('AdaptiveCardHost: Error parsing Markdown', error instanceof Error ? error : undefined);
                }
                result.didProcess = false;
            }
        };
    }
};

export const injectContextProperty = (dataObject: { "$root": object }, theme: Theme, appContext?: BaseComponentContext): IEvaluationContext => {
    let evaluationContext: IEvaluationContext;
    let context: IAdaptiveCardHostEvaluationContext;

    if (appContext) {
        context = {
            theme: theme,
            aadInfo: (appContext?.pageContext?.aadInfo) ? {
                instanceUrl: appContext.pageContext.aadInfo.instanceUrl || '',
                tenantId: appContext.pageContext.aadInfo.tenantId || '',
                userId: appContext.pageContext.aadInfo.userId || '',
            } : undefined,
            cultureInfo: (appContext?.pageContext?.cultureInfo) ? {
                currentCultureName: appContext.pageContext.cultureInfo.currentCultureName,
                currentUICultureName: appContext.pageContext.cultureInfo.currentUICultureName,
                isRightToLeft: appContext.pageContext.cultureInfo.isRightToLeft || false
            } : undefined,
            userInfo: (appContext?.pageContext?.user) ? {
                displayName: appContext.pageContext.user.displayName,
                email: appContext.pageContext.user.email,
                isAnonymousGuestUser: appContext.pageContext.user.isAnonymousGuestUser || false,
                isExternalGuestUser: appContext.pageContext.user.isExternalGuestUser || false,
                loginName: appContext.pageContext.user.loginName,
                preferUserTimeZone: appContext.pageContext.user.preferUserTimeZone || false
            } : undefined,
            spListInfo: (appContext?.pageContext?.list) ? {
                id: appContext.pageContext.list.id.toString(),
                serverRelativeUrl: appContext.pageContext.list.serverRelativeUrl || '',
                title: appContext.pageContext.list.title
            } : undefined,
            spListItemInfo: (appContext?.pageContext?.listItem) ? {
                id: appContext.pageContext.listItem.id.toString(),
            } : undefined,
            spSiteInfo: (appContext?.pageContext?.site) ? {
                absoluteUrl: appContext.pageContext.site.absoluteUrl,
                cdnPrefix: appContext.pageContext.site.cdnPrefix || '',
                classification: appContext.pageContext.site.classification || '',
                correlationId: appContext.pageContext.site.correlationId.toString(),
                id: appContext.pageContext.site.id.toString(),
                isNoScriptEnabled: appContext.pageContext.site.isNoScriptEnabled || false,
                recycleBinItemCount: appContext.pageContext.site.recycleBinItemCount || 0,
                serverRelativeUrl: appContext.pageContext.site.serverRelativeUrl || '',
                serverRequestPath: appContext.pageContext.site.serverRequestPath || '',
                sitePagesEnabled: appContext.pageContext.site.sitePagesEnabled || false
            } : undefined,
            spWebInfo: (appContext?.pageContext?.web) ? {
                absoluteUrl: appContext.pageContext.web.absoluteUrl,
                id: appContext.pageContext.web.id.toString(),
                isAppWeb: appContext.pageContext.web.isAppWeb || false,
                language: appContext.pageContext.web.language || 0,
                languageName: appContext.pageContext.web.languageName || '',
                logoUrl: appContext.pageContext.web.logoUrl || '',
                serverRelativeUrl: appContext.pageContext.web.serverRelativeUrl || '',
                templateName: appContext.pageContext.web.templateName || '',
                title: appContext.pageContext.web.title,
                description: appContext.pageContext.web.description || ''
            } : undefined
        };
    } else {
        context = {
            theme: theme
        };
    }

    if (dataObject) {
        evaluationContext = { $root: { ...dataObject?.$root, "@context": context } };
    } else {
        evaluationContext = { $root: { "@context": context } };
    }

    return evaluationContext;
};
