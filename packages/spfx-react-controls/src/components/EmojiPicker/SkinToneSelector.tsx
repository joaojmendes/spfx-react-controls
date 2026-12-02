import * as React from "react";
import { Badge, Divider, Tooltip, tokens } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { SKIN_TONES, SKIN_TONE_COLORS } from "./emojiData";
import type { SkinTone } from "./emojiData";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import { useEmojiPickerStrings } from "../../hooks/useLocalizationStrings";

export interface ISkinToneSelectorProps {
  value: SkinTone;
  onChange: (tone: SkinTone) => void;
}

const badgeButtonStyle = css({
  background: "none",
  border: "none",
  padding: 2,
  margin: 0,
  borderRadius: tokens.borderRadiusCircular,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "transform 0.12s",
  "&:hover": {
    transform: "scale(1.2)",
  },
  "&:focus-visible": {
    outline: `2px solid ${tokens.colorBrandForeground1}`,
    outlineOffset: 2,
  },
});

const unselectedToneStyle = css({
  borderBottom: "2px solid transparent",
});

const selectedToneStyle = css({
  borderBottom: `2px solid ${tokens.colorBrandForeground1}`,
});

export const SkinToneSelector = React.memo(function SkinToneSelector({
  value,
  onChange,
}: ISkinToneSelectorProps) {
  const strings = useEmojiPickerStrings();
  const skinToneLabels: Record<SkinTone, string> = {
    Default: strings.skinToneDefault,
    Light: strings.skinToneLight,
    MediumLight: strings.skinToneMediumLight,
    Medium: strings.skinToneMedium,
    MediumDark: strings.skinToneMediumDark,
    Dark: strings.skinToneDark,
  };

  return (
    <>
      <Divider style={{ marginTop: 15, marginBottom: 5 }} />
      <TypographyControl
        fontSize="small"
        fontWeight="semibold"
        
      >
        {strings.skinTone}
      </TypographyControl>
      <Stack
        direction="horizontal"
        gap="m"
        padding="m"
        justifyContent="center"
      >
        {SKIN_TONES.map((tone) => (
          <Tooltip
            key={tone}
            content={skinToneLabels[tone]}
            relationship="label"
          >
            <div
              role="radio"
              aria-checked={value === tone}
              tabIndex={0}
              className={value === tone ? selectedToneStyle : unselectedToneStyle}
            >
              <Badge
                shape="circular"
                size="large"
                role="radio"
                aria-checked={value === tone}
                tabIndex={0}
                className={`${badgeButtonStyle} `}
                style={{
                  backgroundColor: SKIN_TONE_COLORS[tone],
                  color: SKIN_TONE_COLORS[tone],
                  outlineColor:
                    value === tone
                      ? tokens.colorBrandForeground1
                      : "transparent",
                }}
                onClick={() => onChange(tone)}
              />
            </div>
          </Tooltip>
        ))}
      </Stack>
    </>
  );
});

SkinToneSelector.displayName = "SkinToneSelector";
