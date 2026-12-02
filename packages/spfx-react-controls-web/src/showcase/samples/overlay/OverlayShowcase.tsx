import React, { useState, useRef, useCallback } from "react";
import {
  tokens,
  Button,
  Badge,
  CompoundButton,
} from "@fluentui/react-components";
import { useOverlayShowcaseStyles } from "./useOverlayShowcaseStyles";
import {
  PanelRight24Regular,
  Dismiss24Regular,
  Info24Regular,
  Warning24Regular,
  Checkmark24Regular,
  DismissCircle24Regular,
} from "@fluentui/react-icons";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import {
  renderDialogProps,
  renderDrawerProps,
  renderHeaderProps,
  popupProps,
} from "../../data/componentProps";
import { Stack } from "@spteck/spfx-react-controls";
import { useWebTheme } from "../../../providers/WebThemeContext";
import {
  renderDialogCode,
  renderDrawerCode,
  renderHeaderCode,
  popupCode,

} from "../../data/overlayShowcaseCodeSamples";
import {
  RenderDialog,
  RenderDrawer,
  RenderHeader,
  Popup,
  TypographyControl,
} from "@spteck/spfx-react-controls";

export const OverlayShowcase: React.FC = () => {
  const styles = useOverlayShowcaseStyles();
  const { theme } = useWebTheme();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerPosition, setDrawerPosition] = useState<"start" | "end">("end");
  const [drawerSize, setDrawerSize] = useState<
    "small" | "medium" | "large" | "full"
  >("medium");
  const [popupOpen, setPopupOpen] = useState(false);
  const [anchorPoint, setAnchorPoint] = useState({ left: 0, top: 0 });
  const popupBtnRef = useRef<HTMLButtonElement>(null);

  const handleOpenPopup = useCallback(() => {
    if (popupBtnRef.current) {
      const rect = popupBtnRef.current.getBoundingClientRect();
      setAnchorPoint({ left: rect.left, top: rect.bottom + 4 });
    }
    setPopupOpen(true);
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Overlays"
        description="Overlay and surface components — dialogs, drawers, popups, and app headers."
      />

      {/* RenderDialog */}
      <ShowcaseSection
        title="RenderDialog"
        description="A Fluent UI 9 Dialog wrapper with title, actions, and controllable open state."
        properties={renderDialogProps}
        code={renderDialogCode}
      >
        <Stack direction="vertical" gap="m" width={200}>
          <Button appearance="primary" onClick={() => setDialogOpen(true)}>
            Open Dialog
          </Button>
          <RenderDialog
            isOpen={dialogOpen}
            dialogTitle={
              <Stack direction="horizontal" gap="s" alignItems="center">
                <Warning24Regular
                  style={{ color: tokens.colorPaletteYellowForeground2 }}
                />
                <TypographyControl fontWeight="semibold" fontSize="l">
                  Confirm Action
                </TypographyControl>
              </Stack>
            }
            maxWidth={520}
            dialogActions={
              <Stack
                paddingTop="m"
                direction="horizontal"
                gap="s"
                justifyContent="flex-end"
                style={{ width: "100%" }}
              >
                <Button
                  appearance="secondary"
                  icon={<DismissCircle24Regular />}
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  appearance="primary"
                  icon={<Checkmark24Regular />}
                  onClick={() => setDialogOpen(false)}
                >
                  Yes, Continue
                </Button>
              </Stack>
            }
            onDismiss={() => setDialogOpen(false)}
          >
            <Stack direction="vertical" gap="l">
              <TypographyControl fontSize="s" style={{ lineHeight: "22px" }}>
                Are you sure you want to continue? This action cannot be undone
                and will permanently apply the changes.
              </TypographyControl>
              <Stack
                direction="horizontal"
                gap="s"
                alignItems="center"
                padding="m"
                style={{
                  borderRadius: tokens.borderRadiusMedium,
                  backgroundColor: tokens.colorNeutralBackground3,
                  border: `1px solid ${tokens.colorNeutralStroke2}`,
                }}
              >
                <Info24Regular
                  style={{
                    color: tokens.colorNeutralForeground3,
                    flexShrink: 0,
                  }}
                />
                <TypographyControl
                  fontSize="xs"
                  color={tokens.colorNeutralForeground3}
                >
                  This dialog is rendered using{" "}
                  <TypographyControl
                    fontSize="xs"
                    fontWeight="semibold"
                    color={tokens.colorNeutralForeground3}
                  >
                    RenderDialog
                  </TypographyControl>{" "}
                  from @spteck/spfx-react-controls.
                </TypographyControl>
              </Stack>
            </Stack>
          </RenderDialog>
        </Stack>
      </ShowcaseSection>

      {/* RenderDrawer */}
      <ShowcaseSection
        title="RenderDrawer"
        description="Fluent UI 9 OverlayDrawer wrapper with configurable position and size."
        properties={renderDrawerProps}
        code={renderDrawerCode}
      >
        <Stack direction="vertical" gap="m">
          <Stack direction="horizontal" gap="m" className={styles.triggerRow}>
            <Stack direction="vertical" gap="xs">
              <TypographyControl
                fontSize="xs"
                fontWeight="semibold"
                color={tokens.colorNeutralForeground3}
              >
                Position
              </TypographyControl>
              <Stack direction="horizontal" gap="xs">
                <Button
                  appearance={
                    drawerPosition === "start" ? "primary" : "outline"
                  }
                  size="small"
                  onClick={() => setDrawerPosition("start")}
                >
                  Start (Left)
                </Button>
                <Button
                  appearance={drawerPosition === "end" ? "primary" : "outline"}
                  size="small"
                  onClick={() => setDrawerPosition("end")}
                >
                  End (Right)
                </Button>
              </Stack>
            </Stack>
            <Stack direction="vertical" gap="xs">
              <TypographyControl
                fontSize="xs"
                fontWeight="semibold"
                color={tokens.colorNeutralForeground3}
              >
                Size
              </TypographyControl>
              <Stack direction="horizontal" gap="xs">
                {(["small", "medium", "large", "full"] as const).map((s) => (
                  <Button
                    key={s}
                    appearance={drawerSize === s ? "primary" : "outline"}
                    size="small"
                    onClick={() => setDrawerSize(s)}
                  >
                    {s}
                  </Button>
                ))}
              </Stack>
            </Stack>
          </Stack>
          <Stack direction="horizontal" gap="s" width={200}>
            <CompoundButton
              appearance="primary"
              icon={<PanelRight24Regular />}
              secondaryContent={`(${drawerPosition}, ${drawerSize})`}
              onClick={
                () => setDrawerOpen(true)
              }
            >
              Open Drawer
            </CompoundButton>
          </Stack>
          <RenderDrawer
            isOpen={drawerOpen}
            position={drawerPosition}
            size={drawerSize}
            onOpenChange={(open) => {
              if (!open) setDrawerOpen(false);
            }}
            footerActions={
               <Stack
              direction="horizontal"
              gap="s"
              justifyContent="flex-end"
              style={{ width: "100%" }}
            >
              <Button
                appearance="secondary"
                onClick={() => setDrawerOpen(false)}
              >
                Close
              </Button>
              <Button appearance="primary" onClick={() => setDrawerOpen(false)}>
                Save
              </Button>
            </Stack>
            }
          >
            <Stack direction="vertical" gap="m">
              <Stack
                direction="horizontal"
                gap="s"
                alignItems="center"
                width="100%"
              >
                <RenderHeader
                  title="Drawer Title"
                  onDismiss={() => setDrawerOpen(false)}
                />
              </Stack>
              <TypographyControl>
                This is a RenderDrawer from @spteck/spfx-react-controls opened at
                position
                <Badge
                  appearance="tint"
                  size="small"
                  style={{ margin: "0 4px" }}
                >
                  {drawerPosition}
                </Badge>
                with size
                <Badge
                  appearance="tint"
                  size="small"
                  style={{ margin: "0 4px" }}
                >
                  {drawerSize}
                </Badge>
                .
              </TypographyControl>
            </Stack>

           
          </RenderDrawer>
        </Stack>
      </ShowcaseSection>

      {/* RenderHeader */}
      <ShowcaseSection
        title="RenderHeader"
        description="Pre-built app header with title, breadcrumb, and action slots."
        properties={renderHeaderProps}
        code={renderHeaderCode}
      >
        <Stack
          direction="vertical"
         
          style={{
            borderRadius: 8,
            overflow: "hidden",
            border: `1px solid ${tokens.colorNeutralStroke2}`,
          }}
        >
          <RenderHeader
            title="My Application"
            description="Welcome to the app dashboard"
            icon={<Info24Regular />}
             
            onDismiss={() => {}}
            showCloseButton={true}
          />
        </Stack>
      </ShowcaseSection>

      {/* Popup */}
      <ShowcaseSection
        title="Popup"
        description="Positioned popup surface anchored to a point — useful for context menus and tooltips."
        properties={popupProps}
        code={popupCode}
      >
        <Stack direction="vertical" gap="m">
          <Button
            ref={popupBtnRef}
            appearance="outline"
            icon={<Info24Regular />}
            onClick={handleOpenPopup}
          >
            Show Popup
          </Button>
          <Popup
            anchorPoint={anchorPoint}
            isOpen={popupOpen}
            onClose={() => setPopupOpen(false)}
            excludeRefs={[popupBtnRef as React.RefObject<HTMLElement>]}
            theme={theme}
            className={styles.popupCard}
            styles={{
              minWidth: 320,
              borderRadius: 12,
              border: `1px solid ${tokens.colorNeutralStroke2}`,
            }}
          >
            <Stack direction="vertical" gap="s" padding="m">
              <TypographyControl fontWeight="semibold">
                Contextual Information
              </TypographyControl>
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
              >
                This popup is rendered using the Popup component from
                @spteck/spfx-react-controls.
              </TypographyControl>
              <Button
                appearance="subtle"
                size="small"
                onClick={() => setPopupOpen(false)}
              >
                Close
              </Button>
            </Stack>
          </Popup>
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
