import React from "react";
import { useNavigate } from "react-router-dom";
import { tokens, Badge } from "@fluentui/react-components";
import { useHomePageStyles } from "./useHomePageStyles";
import { ArrowRight16Regular } from "@fluentui/react-icons";
import {
  Stack,
  Grid,
  TypographyControl,
  Card,
  Space,
} from "@spteck/spfx-react-controls";
import {
  AccessibilityCheckmarkRegular,
  ShieldCheckmarkRegular,
  KeyboardRegular,
  EyeRegular,
} from "@fluentui/react-icons";
import { categories } from "../data/homePageData";

export const HomePage: React.FC = () => {
  const styles = useHomePageStyles();
  const navigate = useNavigate();
  const totalComponents = 105; // unique component folders in spfx-react-controls/src/components
  const totalHooks =
    categories.find((cat) => cat.path === "/hooks")?.count ?? 0;

  return (
    <Stack direction="vertical" style={{ maxWidth: "100vw" }}>
      {/* Hero */}
      <Stack direction="vertical" gap="l" padding="xxl" paddingLeft="xs">
        <TypographyControl
          paddingBottom="xxl"
          paddingTop="xxl"
          fontSize={tokens.fontSizeHero900}
          fontWeight="bold"
          color={tokens.colorBrandForeground1}
          style={{ lineHeight: 1.2 }}
        >
          SPFx React Controls
        </TypographyControl>
        <TypographyControl
          fontSize="m"
          color={tokens.colorNeutralForeground3}
          style={{ maxWidth: 600, lineHeight: 1.6 }}
        >
          A standalone showcase of browser-compatible React controls built on
          Fluent UI 9, with responsive examples ready to explore and test.
        </TypographyControl>
        <Stack direction="horizontal" gap="m" wrap={true}>
          <Badge appearance="outline" size="large" color="brand">
            Fluent UI 9
          </Badge>
          <Badge appearance="outline" size="large" color="informative">
            @emotion/css
          </Badge>
          <Badge appearance="outline" size="large" color="subtle">
            TypeScript
          </Badge>
          <Badge appearance="outline" size="large" color="success">
            WCAG 2.1 AA
          </Badge>
        </Stack>
      </Stack>

      {/* Stats */}
      {/*  <Grid
        cols={4}
        minItemWidth={150}
        horizontalSpacing="m"
        verticalSpacing="m"
        marginBottom={"xxl"}
        marginTop={"xxl"}
        padding={"m"}
      >
        <Card
          cardBody={
            <Stack direction="vertical" gap="m" padding="xl">
              <TypographyControl
                fontSize={tokens.fontSizeHero800}
                fontWeight="bold"
                color={tokens.colorBrandForeground1}
              >
                {totalComponents}+
              </TypographyControl>
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
              >
                Unique Components
              </TypographyControl>
            </Stack>
          }
        />
        <Card
          cardBody={
            <Stack direction="vertical" gap="m" padding="xl">
              <TypographyControl
                fontSize={tokens.fontSizeHero800}
                fontWeight="bold"
                color={tokens.colorBrandForeground1}
              >
                {totalHooks}
              </TypographyControl>
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
              >
                Custom Hooks
              </TypographyControl>
            </Stack>
          }
        />
      </Grid> */}

      {/* Accessibility & Compliance */}
      <Stack direction="vertical" padding="m" marginBottom="xxl">
        <Card
          cardHeader={
            <Stack direction="horizontal" gap="s" alignItems="center">
              <ShieldCheckmarkRegular
                style={{
                  fontSize: 24,
                  color: tokens.colorPaletteLightGreenForeground1,
                }}
              />
              <TypographyControl
                fontSize="l"
                fontWeight="bold"
                color={tokens.colorNeutralForeground1}
              >
                Accessibility & Compliance
              </TypographyControl>
            </Stack>
          }
          cardHeaderDescription={
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              WCAG 2.1 Level AA
            </TypographyControl>
          }
          cardBody={
            <Stack
              direction="vertical"
              gap="l"
              padding="m"
              alignItems="flex-start"
            >
              <TypographyControl
                fontSize="s"
                color={tokens.colorNeutralForeground2}
                style={{ lineHeight: 1.6 }}
              >
                Every component in this library is built to meet WCAG 2.1 Level
                AA compliance out of the box. Accessible defaults are baked in —
                no extra configuration required.
              </TypographyControl>
              <Stack direction="vertical" gap="m" alignItems="flex-start">
                <Stack direction="horizontal" gap="s" alignItems="center">
                  <AccessibilityCheckmarkRegular
                    style={{
                      fontSize: 20,
                      color: tokens.colorPaletteLightGreenForeground1,
                    }}
                  />
                  <TypographyControl
                    fontSize="xs"
                    color={tokens.colorNeutralForeground2}
                  >
                    ARIA roles & labels by default
                  </TypographyControl>
                </Stack>
                <Stack direction="horizontal" gap="s" alignItems="center">
                  <KeyboardRegular
                    style={{
                      fontSize: 20,
                      color: tokens.colorPaletteLightGreenForeground1,
                    }}
                  />
                  <TypographyControl
                    fontSize="xs"
                    color={tokens.colorNeutralForeground2}
                  >
                    Full keyboard navigation
                  </TypographyControl>
                </Stack>
                <Stack direction="horizontal" gap="s" alignItems="center">
                  <EyeRegular
                    style={{
                      fontSize: 20,
                      color: tokens.colorPaletteLightGreenForeground1,
                    }}
                  />
                  <TypographyControl
                    fontSize="xs"
                    color={tokens.colorNeutralForeground2}
                  >
                    Visible focus indicators
                  </TypographyControl>
                </Stack>
                <Stack direction="horizontal" gap="s" alignItems="center">
                  <ShieldCheckmarkRegular
                    style={{
                      fontSize: 20,
                      color: tokens.colorPaletteLightGreenForeground1,
                    }}
                  />
                  <TypographyControl
                    fontSize="xs"
                    color={tokens.colorNeutralForeground2}
                  >
                    Screen reader optimized
                  </TypographyControl>
                </Stack>
              </Stack>
            </Stack>
          }
        />
      </Stack>

      {/* Category cards */}
      <Grid
        gridItemAutoFlow="fill"
        minItemWidth={220}
        horizontalSpacing="m"
        verticalSpacing="m"
        padding="m"
      >
        {[...categories]
          .filter((cat) => cat.container === "components")
          .sort((a, b) => a.title.localeCompare(b.title))
          .map((cat) => (
            <Card
              key={cat.path}
              className={styles.card}
              onClick={() => navigate(cat.path)}
              cardHeaderImage={
                <Stack
                  direction="horizontal"
                  alignItems="center"
                  justifyContent="center"
                  className={styles.iconBox}
                  style={{
                    backgroundColor: `${cat.color}20`,
                    color: cat.color,
                  }}
                >
                  {cat.icon}
                </Stack>
              }
              cardHeader={
                <Stack direction="horizontal" gap="s" alignItems="center">
                  <TypographyControl fontWeight="semibold">
                    {cat.title}
                  </TypographyControl>
                  {cat.badge && (
                    <Badge appearance="filled" color="brand" size="small">
                      {cat.badge}
                    </Badge>
                  )}
                </Stack>
              }
              cardHeaderDescription={
                <TypographyControl
                  fontSize="xs"
                  color={tokens.colorNeutralForeground3}
                >
                  {cat.count
                    ? `${"controls" in cat && cat.controls ? `control${cat.count > 1 ? "s" : ""}` : `showcase${cat.count > 1 ? "s" : ""}`}`
                    : ""}
                </TypographyControl>
              }
              cardHeaderAction={
                <ArrowRight16Regular
                  style={{ color: tokens.colorNeutralForeground3 }}
                />
              }
              cardBody={
                <Stack padding="m">
                  <TypographyControl
                    fontSize="xs"
                    color={tokens.colorNeutralForeground2}
                    style={{ lineHeight: 1.5, wordBreak: "break-word" }}
                    numberOfLines={3}
                    truncate
                    block
                  >
                    {cat.description}
                  </TypographyControl>
                </Stack>
              }
            />
          ))}
      </Grid>
    </Stack>
  );
};
