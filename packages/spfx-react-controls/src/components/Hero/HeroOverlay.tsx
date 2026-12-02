/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from "react";
import { Button } from "@fluentui/react-components";

import { TypographyControl } from "../typographyControl";
import { IHeroItem, IHeroProps } from "./IHeroProps";
import { useHeroStyles } from "./useHeroStyles";

export interface IHeroOverlayProps {
  item: IHeroItem;
  heroProps: IHeroProps;
  containerWidth: number;
  mediaType?: 'image' | 'video';
}

export const HeroOverlay: React.FC<IHeroOverlayProps> = React.memo(
  ({ item, heroProps, containerWidth, mediaType = 'image' }) => {
    const {
      title,
      description,
      callToActionLabel,
      callToActionUrl,
      textPosition = "bottom-left",
      overlayOpacity = 0.45,
    } = item;
    const hasContent = title || description || callToActionLabel;

    const { overlayRoot, overlayScrim, overlayContent, overlayTextGroup, overlayTitle, overlayDescription, overlayCta } = useHeroStyles(
      heroProps,
      containerWidth,
      mediaType,
    );

    if (!hasContent) return null;

    return (
   
      <div className={overlayRoot}>
        <div className={overlayScrim(overlayOpacity)} aria-hidden="true" />
        <div className={overlayContent(textPosition)}>
         
          {(title || description) && (
            <div className={overlayTextGroup}>
              {title && (
                <TypographyControl
                  fontSize="xl"
                  fontWeight="bold"
                  numberOfLines={2}
                  truncate
                  className={overlayTitle}
                >
                  {title}
                </TypographyControl>
              )}
              {description && (
                <TypographyControl
                  fontSize="m"
                  numberOfLines={2}
                  className={overlayDescription}
                >
                  {description}
                </TypographyControl>
              )}
            </div>
          )}
          {/* Button: fixed size, always visible */}
          {callToActionLabel && callToActionUrl && (
            <Button
              appearance="primary"
              onClick={
                (e) => {
                  // Prevents the click from bubbling to the cell's onClick (if present)
                  e.stopPropagation();
                  window.open(callToActionUrl, '_blank', 'noopener,noreferrer');
                }
              }
            
              target="_blank"
              rel="noopener noreferrer"
              className={overlayCta}
            >
              {callToActionLabel}
            </Button>
          )}
        </div>
      </div>
     
    );
  },
);

 
