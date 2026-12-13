import * as React from "react";

import { Button, Caption1, Divider, tokens } from "@fluentui/react-components";

import { Dismiss24Regular } from "@fluentui/react-icons";
import { IRenderHeaderProps } from "./IRenderHeaderProps";
import { Icon } from "@iconify/react";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";

export const RenderHeader: React.FunctionComponent<IRenderHeaderProps> = (
  props: React.PropsWithChildren<IRenderHeaderProps>,
) => {
  const { onDismiss, title, description, icon, showCloseButton = true } = props;
  const commonStrings = useCommonStrings();

  return (
    <Stack direction="vertical" width="100%">
      <Stack
        direction="horizontal"
        padding="s"
        gap="l"
        justifyContent="space-between"
      >
        <Stack direction="horizontal" alignItems="center" width="100%" gap="m">
          {icon ? (
            React.isValidElement(icon) ? (
              icon
            ) : (
              <Icon icon={icon as string} />
            )
          ) : null}
          <Stack
            direction="vertical"
            justifyContent="flex-start"
            alignItems="flex-start"
            width="100%"
          >
            {React.isValidElement(title) ? (
              title
            ) : (
              <Stack
                direction="horizontal"
                justifyContent="space-between"
                gap="l"
                width={"100%"}
                alignItems="center"
              >
                <TypographyControl
                  style={{ lineHeight: 2 }}
                  fontSize="l"
                  block
                  truncate
                  numberOfLines={1}
                >
                  {title}
                </TypographyControl>
                {showCloseButton && (
                  <Button
                    appearance="transparent"
                    onClick={(ev: React.MouseEvent<HTMLButtonElement>) => {
                      ev.stopPropagation();
                      ev.preventDefault();
                      onDismiss(false);
                    }}
                    icon={
                      <Dismiss24Regular style={{ width: 18, height: 18 }} />
                    }
                    color={tokens.colorBrandBackground}
                    aria-label={commonStrings.close}
                  />
                )}
              </Stack>
            )}
            {React.isValidElement(description) ? (
              description
            ) : (
              <Caption1
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 4,
                  WebkitBoxOrient: "vertical",
                  textAlign: "start",
                  textOverflow: "ellipsis",
                  wordBreak: "break-word",
                }}
              >
                {description}
              </Caption1>
            )}
          </Stack>
        </Stack>
      </Stack>
      <Divider style={{ marginTop: 6 }} />
    </Stack>
  );
};
