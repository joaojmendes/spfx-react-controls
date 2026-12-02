import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  tokens,
  Badge,
  Button,
  Divider,
  Tooltip,
  Hamburger,
  Link,
  Switch,
} from "@fluentui/react-components";
import { useAppShellStyles } from "./useAppShellStyles";
import {
  Library24Regular,
  Navigation24Regular,
  Home24Regular,
  WeatherSunny24Regular,
  WeatherMoon24Regular,
} from "@fluentui/react-icons";
import {
  Stack,
  TypographyControl,
  Navigation,
} from "@spteck/spfx-react-controls";
import type { INavItem } from "@spteck/spfx-react-controls";
import { categories } from "../data/homePageData";
import { useWebTheme } from "../../providers/WebThemeContext";

const MOBILE_VIEWPORT_QUERY = "(max-width: 767px)";

/* ─── Navigation data ─── */
const baseNavItems: INavItem[] = [
  { key: "/", name: "Home", icon: <Home24Regular />, href: "/" },
  {
    key: "components",
    name: "Components",
    isSectionHeader: true,
    children: [
      ...categories
        .filter((item) => item.container === "components")
        .sort((a, b) => a.title.localeCompare(b.title))
        .map((item) => ({
          key: item.path,
          name: item.title,
          href: item.path,
          icon: item.icon,
        })),
    ],
  },
  {
    key: "advanced",
    name: "Advanced",
    isSectionHeader: true,
    children: [
      ...categories
        .filter((item) => item.container === "advanced")
        .map((item) => ({
          key: item.path,
          name: item.title,
          href: item.path,
          icon: item.icon,
        })),
    ],
  },
  {
    key: "hooks",
    name: "Hooks",
    isSectionHeader: true,
    children: [
      ...categories
        .filter((item) => item.container === "hooks")
        .map((item) => ({
          key: item.path,
          name: item.title,
          href: item.path,
          icon: item.icon,
        })),
    ],
  },
  {
    key: "installation",
    name: "Installation",
    isSectionHeader: true,
    children: [
      ...categories
        .filter((item) => item.container === "installation")
        .map((item) => ({
          key: item.path,
          name: item.title,
          href: item.path,
          icon: item.icon,
        })),
    ],
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const styles = useAppShellStyles();
  const { canToggleTheme, isDarkTheme, toggleTheme } = useWebTheme();
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => window.matchMedia(MOBILE_VIEWPORT_QUERY).matches,
  );
  const [open, setOpen] = useState(
    () => !window.matchMedia(MOBILE_VIEWPORT_QUERY).matches,
  );
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = useMemo<INavItem[]>(() => baseNavItems, []);

  const allNavItems = useMemo(
    () => navItems.flatMap((item) => (item.children ? item.children : [item])),
    [navItems],
  );

  const currentNav = allNavItems.find((n) => n.key === location.pathname);

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_VIEWPORT_QUERY);
    const handleViewportChange = (event: MediaQueryListEvent): void => {
      setIsMobileViewport(event.matches);
      setOpen(!event.matches);
    };

    mediaQuery.addEventListener("change", handleViewportChange);
    return () => mediaQuery.removeEventListener("change", handleViewportChange);
  }, []);

  return (
    <Stack
      id="react-controls-showcase-shell"
      direction="horizontal"
      className={styles.root}
      style={{ height: "100%" }}
    >
      {/* NavDrawer Sidebar — native FluentUI 9 */}
      <Navigation
        open={open}
        drawerType={isMobileViewport ? "overlay" : "inline"}
        size="small"
        items={navItems}
        selectedKey={location.pathname}
        onNavigate={(_key: string, href?: string) => {
          if (href) navigate(href);
          if (isMobileViewport) setOpen(false);
        }}
        header={
          <Hamburger
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle navigation"
          />
        }
        appItem={{ name: "React Controls", icon: <Library24Regular /> }}
        footer={
          <Stack direction="vertical" gap="s" alignItems="center" padding="m">
            <Badge appearance="outline" size="small" color="informative">
              SPFx 1.24.2 - 2026 João Mendes (MVP)
            </Badge>
            <Link
              onClick={() =>
                (window.location.href = "mailto:joao.j.mendes@spteck.com")
              }
              inline
              style={{ textDecoration: "none" }}
            >
              <TypographyControl
                fontSize="xs"
                color={tokens.colorBrandForegroundLink}
              >
                Please contact me if you need custom controls or exclusive
                support.
              </TypographyControl>
            </Link>
          </Stack>
        }
      />

      {/* Main content */}
      <Stack direction="vertical" className={styles.content}>
        <Stack
          direction="horizontal"
          gap="m"
          alignItems="center"
          justifyContent="space-between"
          padding="m"
          className={styles.topBar}
        >
          <Stack direction="horizontal" gap="m" alignItems="center">
            <Tooltip
              content={open ? "Collapse sidebar" : "Expand sidebar"}
              relationship="label"
            >
              <Button
                appearance="subtle"
                icon={<Navigation24Regular />}
                onClick={() => setOpen((o) => !o)}
              />
            </Tooltip>
            <Divider vertical style={{ height: 24 }} />
            <TypographyControl fontWeight="semibold" fontSize="m">
              {currentNav?.name ?? "React Controls"}
            </TypographyControl>
          </Stack>
          <Stack direction="horizontal" gap="s" alignItems="center">
            {canToggleTheme ? (
              <Tooltip
                content={isDarkTheme ? "Switch to light theme" : "Switch to dark theme"}
                relationship="label"
              >
                <Switch
                  checked={isDarkTheme}
                  onChange={toggleTheme}
                  label={
                    <Stack direction="horizontal" gap="xs" alignItems="center">
                      {isDarkTheme ? (
                        <WeatherMoon24Regular />
                      ) : (
                        <WeatherSunny24Regular />
                      )}
                      <TypographyControl fontSize="xs">
                        {isDarkTheme ? "Dark" : "Light"}
                      </TypographyControl>
                    </Stack>
                  }
                  aria-label="Toggle dark theme"
                />
              </Tooltip>
            ) : (
              <Stack direction="horizontal" gap="xs" alignItems="center">
                {isDarkTheme ? <WeatherMoon24Regular /> : <WeatherSunny24Regular />}
                <TypographyControl fontSize="xs">
                  SharePoint theme
                </TypographyControl>
              </Stack>
            )}
            <Divider vertical style={{ height: 24 }} />
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              @spteck/spfx-react-controls
            </TypographyControl>
          </Stack>
        </Stack>

        <Stack direction="vertical" padding="xxl" className={styles.main}>
          {children}
        </Stack>
      </Stack>
    </Stack>
  );
};
