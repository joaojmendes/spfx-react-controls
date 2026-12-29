import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { LayoutShowcase } from './pages/LayoutShowcase';
import { DataShowcase } from './pages/DataShowcase';
import { DetailsListShowcase } from './pages/DetailsListShowcase';
import { ActivityItemShowcase } from './pages/ActivityItemShowcase';
import { FormShowcase } from './pages/FormShowcase';
import { FeedbackShowcase } from './pages/FeedbackShowcase';
import { NavigationShowcase } from './pages/NavigationShowcase';
import { MediaShowcase } from './pages/MediaShowcase';
import { TypographyShowcase } from './pages/TypographyShowcase';
import { OverlayShowcase } from './pages/OverlayShowcase';
import { HooksShowcase } from './pages/HooksShowcase';
import { KPIShowcase } from './pages/KPIShowcase';
import { Installation } from './pages/Installation';
import { DropzoneShowcase } from './pages/DropzoneShowcase';
import { SpotlightShowcase } from './pages/SpotlightShowcase';
import { PlaceholderShowcase } from './pages/PlaceholderShowcase';
import { ColorPickerShowcase } from './pages/ColorPickerShowcase';
import { SkeletonShowcase } from './pages/SkeletonShowcase';
import { BlockquoteShowcase } from './pages/BlockquoteShowcase';
import { MarqueeShowcase } from './pages/MarqueeShowcase';
import { SpoilerShowcase } from './pages/SpoilerShowcase';
import { AccordionShowcase } from './pages/AccordionShowcase';
import { PickerShowcase } from './pages/PickerShowcase';
import { TreeControlShowcase } from './pages/TreeControlShowcase';
import { TermSetNavigationShowcase } from './pages/TermSetNavigationShowcase';
import { UserCardShowcase } from './pages/UserCardShowcase';
import { SPFilePickerShowcase } from './pages/SPFilePickerShowcase';
import { BackgroundImageShowcase } from './pages/BackgroundImageShowcase';
import { TimelineShowcase } from "./pages/TimelineShowcase";
import { StepperShowcase } from "./pages/StepperShowcase";
import { ProgressShowcase } from "./pages/ProgressShowcase";
import { InlineSVGShowcase } from './pages/InlineSVGShowcase';
import { RichTextEditorShowcase } from './pages/RichTextEditorShowcase';
import { TextControlShowcase } from './pages/TextControlShowcase';
import { EmojiPickerShowcase } from './pages/EmojiPickerShowcase';
import { IconPickerShowcase } from './pages/IconPickerShowcase';
import { UserProfileShowcase } from "./pages/UserProfileShowcase";
import { UserGroupsShowcase } from "./pages/UserGroupsShowcase";
import { TeamsShowcase } from "./pages/TeamsShowcase";
import { CloudDriveShowcase } from './pages/CloudDriveShowcase';
import { MyLicensesShowcase } from './pages/MyLicensesShowcase';
import { RecentlyUsedInsightsShowcase } from "./pages/RecentlyUsedInsightsShowcase";
import { RecentlySharedInsightsShowcase } from './pages/RecentlySharedInsightsShowcase';
import { TrendingInsightsShowcase } from "./pages/TrendingInsightsShowcase";
import { EmailShowcase } from './pages/EmailShowcase';
import { TaskShowcase } from "./pages/TaskShowcase";
import { MyTeamShowcase } from './pages/MyTeamShowcase';
import { OrganizationChartShowcase } from './pages/OrganizationChartShowcase';
import { CompanyDirectoryShowcase } from './pages/CompanyDirectoryShowcase';
import { AppsShowcase } from './pages/AppsShowcase';
import { HeroShowcase } from './pages/HeroShowcase';
import { EventCardShowcase } from './pages/EventCardShowcase';
import { EventCardCompactShowcase } from './pages/EventCardCompactShowcase';
import { EventBigCardShowcase } from './pages/EventBigCardShowcase';
import { EventFeedShowcase } from './pages/EventFeedShowcase';
import { EventMiniListShowcase } from './pages/EventMiniListShowcase';
import { NewsCardShowcase } from './pages/NewsCardShowcase';
import { NewsCardCompactShowcase } from './pages/NewsCardCompactShowcase';
import { NewsBigCardShowcase } from './pages/NewsBigCardShowcase';
import { NewsFeedShowcase } from './pages/NewsFeedShowcase';
import { NewsTrendingFeedShowcase } from './pages/NewsTrendingFeedShowcase';
import { UseFluentEmojiShowcase } from './pages/UseFluentEmojiShowcase';
import { UsePollingShowcase } from "./pages/UsePollingShowcase";
import { UseLoggingShowcase } from './pages/UseLoggingShowcase';
import { UseIndexedDBCacheShowcase } from './pages/UseIndexedDBCacheShowcase';
import { UseAppToastShowcase } from "./pages/UseAppToastShowcase";
import { UseTimeZoneHelperShowcase } from "./pages/UseTimeZoneHelperShowcase";
import { UseExportDataShowcase } from "./pages/UseExportDataShowcase";
import { DashboardShowcase } from './pages/DashboardShowcase';
import { ChoiceGroupShowcase } from './pages/ChoiceGroupShowcase';
import { PollShowcase } from './pages/PollShowcase';
import { AniversariesShowcase } from './pages/AniversariesShowcase';
import { GanttChartShowcase } from './pages/GanttChartShowcase';
import { MegaMenuShowcase } from './pages/MegaMenuShowcase';
import { SiteMegaMenuShowcase } from './pages/SiteMegaMenuShowcase';
import { PdfViewerShowcase } from './pages/PdfViewerShowcase';
import { TextControlE2EPage } from './pages/TextControlE2EPage';
import { ImageTextOverlayShowcase } from './pages/ImageTextOverlayShowcase';
import { ImageTextOverlayE2EPage } from './pages/ImageTextOverlayE2EPage';
import { CallToActionGroupE2EPage } from './pages/CallToActionGroupE2EPage';
import { CallToActionGroupShowcase } from './pages/CallToActionGroupShowcase';
import { DashboardE2EPage } from './pages/DashboardE2EPage';
import { PhotoAlbumShowcase } from './pages/PhotoAlbumShowcase';
import { QRCodeShowcase } from './pages/QRCodeShowcase';
import { HeatMapShowcase } from './pages/HeatMapShowcase';
import { LocationPickerShowcase } from './pages/LocationPickerShowcase';
import { ListItemAttachmentsShowcase } from './pages/ListItemAttachmentsShowcase';
import { ListItemCommentsShowcase } from './pages/ListItemCommentsShowcase';
import { SecurityTrimmedControlShowcase } from './pages/SecurityTrimmedControlShowcase';
import type { SecurityTrimmedPermission } from '@spteck/spfx-react-controls';

import { OTPFieldShowcase } from './pages/OTPFieldShowcase';
import { FieldCollectionDataShowcase } from './pages/FieldCollectionDataShowcase';
import { FileTypeIconShowcase } from './pages/FileTypeIconShowcase';
import { FlexibleLayoutShowcase } from './pages/FlexibleLayoutShowcase';
import { ThemeManagerShowcase } from './pages/ThemeManagerShowcase';
import { ThemePickerShowcase } from './pages/ThemePickerShowcase';

interface IAppProps {
  securityTrimmedPermission?: SecurityTrimmedPermission;
  useLiveTeams?: boolean;
}

export const App: React.FC<IAppProps> = ({
  securityTrimmedPermission,
  useLiveTeams = false,
}) => {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/layout" element={<LayoutShowcase />} />
        <Route path="/data" element={<DataShowcase />} />
        <Route path="/detailslist" element={<DetailsListShowcase />} />
        <Route path="/activityitem" element={<ActivityItemShowcase />} />
        <Route path="/forms" element={<FormShowcase />} />
        <Route path="/ganttchart" element={<GanttChartShowcase />} />
        <Route path="/megamenu" element={<MegaMenuShowcase />} />
        <Route path="/sitemegamenu" element={<SiteMegaMenuShowcase />} />
        <Route path="/pdfviewer" element={<PdfViewerShowcase />} />
        <Route path="/photoalbum" element={<PhotoAlbumShowcase />} />
        <Route path="/qrcode" element={<QRCodeShowcase />} />
        <Route path="/heatmap" element={<HeatMapShowcase />} />
        <Route path="/locationpicker" element={<LocationPickerShowcase />} />
        <Route path="/listitemattachments" element={<ListItemAttachmentsShowcase />} />
        <Route path="/listitemcomments" element={<ListItemCommentsShowcase />} />
        <Route
          path="/securitytrimmedcontrol"
          element={
            <SecurityTrimmedControlShowcase
              permission={securityTrimmedPermission}
            />
          }
        />
        <Route path="/dropzone" element={<DropzoneShowcase />} />
        <Route path="/feedback" element={<FeedbackShowcase />} />
        <Route path="/navigation" element={<NavigationShowcase />} />
        <Route path="/media" element={<MediaShowcase />} />
        <Route path="/typography" element={<TypographyShowcase />} />
        <Route path="/overlays" element={<OverlayShowcase />} />
        <Route path="/spotlight" element={<SpotlightShowcase />} />
        <Route path="/placeholder" element={<PlaceholderShowcase />} />
        <Route path="/colorpicker" element={<ColorPickerShowcase />} />
        <Route path="/skeleton" element={<SkeletonShowcase />} />
        <Route path="/blockquote" element={<BlockquoteShowcase />} />
        <Route path="/marquee" element={<MarqueeShowcase />} />
        <Route path="/spoiler" element={<SpoilerShowcase />} />
        <Route path="/accordion" element={<AccordionShowcase />} />
        <Route
          path="/pickers"
          element={<PickerShowcase useLiveTeams={useLiveTeams} />}
        />
        <Route path="/treecontrol" element={<TreeControlShowcase />} />
        <Route path="/termsetnavigation" element={<TermSetNavigationShowcase />} />
        <Route path="/usercard" element={<UserCardShowcase />} />
        <Route path="/spfilepicker" element={<SPFilePickerShowcase />} />
        <Route path="/backgroundimage" element={<BackgroundImageShowcase />} />
        <Route path="/timeline" element={<TimelineShowcase />} />
        <Route path="/stepper" element={<StepperShowcase />} />
        <Route path="/progress" element={<ProgressShowcase />} />
        <Route path="/richtext" element={<RichTextEditorShowcase />} />
        <Route path="/textcontrol" element={<TextControlShowcase />} />
        <Route path="/image-text-overlay" element={<ImageTextOverlayShowcase />} />
        <Route path="/call-to-action-group" element={<CallToActionGroupShowcase />} />
        <Route path="/flexiblelayout" element={<FlexibleLayoutShowcase />} />
        <Route path="/thememanager" element={<ThemeManagerShowcase />} />
        <Route path="/themepicker" element={<ThemePickerShowcase />} />
        <Route path="/__e2e__/textcontrol" element={<TextControlE2EPage />} />
        <Route
          path="/__e2e__/image-text-overlay"
          element={<ImageTextOverlayE2EPage />}
        />
        <Route path="/__e2e__/dashboard" element={<DashboardE2EPage />} />
        <Route
          path="/__e2e__/call-to-action-group"
          element={<CallToActionGroupE2EPage />}
        />
        <Route path="/emojipicker" element={<EmojiPickerShowcase />} />
        <Route path="/iconpicker" element={<IconPickerShowcase />} />
        <Route path="/inlinesvg" element={<InlineSVGShowcase />} />
        <Route path="/userprofile" element={<UserProfileShowcase />} />
        <Route path="/usergroups" element={<UserGroupsShowcase />} />
        <Route path="/teams" element={<TeamsShowcase />} />
        <Route path="/clouddrive" element={<CloudDriveShowcase />} />
        <Route path="/mylicenses" element={<MyLicensesShowcase />} />
        <Route path="/recentlyusedinsights" element={<RecentlyUsedInsightsShowcase />} />
        <Route path="/recentlysharedinsights" element={<RecentlySharedInsightsShowcase />} />
        <Route path="/trendinginsights" element={<TrendingInsightsShowcase />} />
        <Route path="/email" element={<EmailShowcase />} />
        <Route path="/task" element={<TaskShowcase />} />
        <Route path="/my-team" element={<MyTeamShowcase />} />
        <Route
          path="/organization-chart"
          element={<OrganizationChartShowcase useLiveTeams={useLiveTeams} />}
        />
        <Route
          path="/company-directory"
          element={<CompanyDirectoryShowcase useLiveTeams={useLiveTeams} />}
        />
        <Route path="/apps" element={<AppsShowcase />} />
        <Route path="/hero" element={<HeroShowcase />} />
        <Route path="/eventcard" element={<EventCardShowcase />} />
        <Route path="/eventcardcompact" element={<EventCardCompactShowcase />} />
        <Route path="/eventbigcard" element={<EventBigCardShowcase />} />
        <Route path="/eventfeed" element={<EventFeedShowcase />} />
        <Route path="/eventminilist" element={<EventMiniListShowcase />} />
        <Route path="/newscard" element={<NewsCardShowcase />} />
        <Route path="/newscardcompact" element={<NewsCardCompactShowcase />} />
        <Route path="/newsbigcard" element={<NewsBigCardShowcase />} />
        <Route path="/newsfeed" element={<NewsFeedShowcase />} />
        <Route path="/newstrendingfeed" element={<NewsTrendingFeedShowcase />} />
        <Route path="/hooks" element={<HooksShowcase />} />
        <Route path="/hooks/use-fluent-emoji" element={<UseFluentEmojiShowcase />} />
        <Route path="/hooks/use-polling" element={<UsePollingShowcase />} />
        <Route path="/hooks/use-logging" element={<UseLoggingShowcase />} />
        <Route path="/hooks/use-indexeddb" element={<UseIndexedDBCacheShowcase />} />
        <Route path="/hooks/use-app-toast" element={<UseAppToastShowcase />} />
        <Route path="/hooks/use-timezone-helper" element={<UseTimeZoneHelperShowcase />} />
        <Route path="/hooks/use-export-data" element={<UseExportDataShowcase />} />
        <Route path="/kpi" element={<KPIShowcase />} />
        <Route path="/dashboard" element={<DashboardShowcase />} />
        <Route path="/choicegroup" element={<ChoiceGroupShowcase />} />
        <Route path="/poll" element={<PollShowcase />} />
        <Route path="/anniversaries" element={<AniversariesShowcase />} />
        <Route path="/installation" element={<Installation />} />
        <Route path="/otpfield" element={<OTPFieldShowcase />} />
        <Route
          path="/fieldcollectiondata"
          element={<FieldCollectionDataShowcase />}
        />
        <Route path="/filetypeicon" element={<FileTypeIconShowcase />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
};
