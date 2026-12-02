// IconButton.tsx
import * as React from "react";

import { Button } from "@fluentui/react-components";

export interface IconButtonProps {
  /** Accessible label for the button */
  ariaLabel: string;
  /** Icon properties: image source, and optionally height and width */
  iconProps: {
    src: string;
    height?: string;
    width?: string;
  };
  /** Optional custom styles for the button root */
  styles?: React.CSSProperties;
  /** Optional CSS class name for the button */
  className?: string;
  /** Optional click event handler */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

export const IconButton: React.FC<IconButtonProps> = (props) => {
  const { ariaLabel, iconProps, styles, className, onClick, ...rest } = props;
  return (
    <Button
      appearance="transparent"
      aria-label={ariaLabel}
      className={className}
      onClick={onClick}
      style={styles}
      {...rest}
    >
      <img
        src={iconProps.src}
        alt={ariaLabel}
        style={{
          height: iconProps.height || "100%",
          width: iconProps.width || "auto",
        }}
      />
    </Button>
  );
};
