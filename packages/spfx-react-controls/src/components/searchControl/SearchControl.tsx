/** @jsxImportSource @emotion/react */
import * as React from "react";
import { useCallback, useRef, useState } from "react";

import { SearchBox } from "@fluentui/react-components";
import type { SearchBoxChangeEvent } from "@fluentui/react-components";
import { SearchRegular } from "@fluentui/react-icons";

import { ISearchControlProps } from "./ISearchControlProps";
import { useSearchControlStyles } from "./useSearchControlStyles";
import { useSearchControlStrings } from '../../localization';

export const SearchControl: React.FC<ISearchControlProps> = ({
  placeholder,
  onSearch,
  onChange,
  onClear,
  disabled = false,
  className,
  width,
  value: controlledValue,
  shape = "circular",
  contentBefore,
  size,
}) => {
  const [internalValue, setInternalValue] = useState("");
  const searchBoxRef = useRef<HTMLInputElement>(null);
  const { searchBoxStyles, searchBoxNormalStyles, iconWrapperStyles } =
    useSearchControlStyles();
  const strings = useSearchControlStrings();
  const resolvedPlaceholder = placeholder || strings.placeholder;

  const isControlled = controlledValue !== undefined;
  const displayValue = isControlled ? controlledValue : internalValue;

  const activeStyles =
    shape === "circular" ? searchBoxStyles : searchBoxNormalStyles;

  /**
   * Handle search input changes
   */
  const handleChange = useCallback(
    (_event: SearchBoxChangeEvent, data: { value: string }) => {
      if (!isControlled) {
        setInternalValue(data.value);
      }
      onChange?.(data.value);
    },
    [isControlled, onChange]
  );

  /**
   * Handle dismiss/clear button click
   */
  const handleDismiss = useCallback(() => {
    if (!isControlled) {
      setInternalValue("");
    }
    searchBoxRef.current?.blur();
    onClear?.();
    onSearch?.("");
  }, [isControlled, onClear, onSearch]);

  /**
   * Handle Enter and Escape key presses
   */
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Enter" && displayValue.trim()) {
        onSearch?.(displayValue.trim());
      } else if (event.key === "Escape") {
        searchBoxRef.current?.blur();
        if (!isControlled) {
          setInternalValue("");
        }
        onClear?.();
      }
    },
    [displayValue, isControlled, onSearch, onClear]
  );

  const beforeIcon = contentBefore ?? (
    <span css={iconWrapperStyles}>
      <SearchRegular />
    </span>
  );

  return (
    <SearchBox
      ref={searchBoxRef}
      css={activeStyles}
      className={className}
      style={{ width }}
      placeholder={resolvedPlaceholder}
      value={displayValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      size={size}
      contentBefore={beforeIcon}
      dismiss={{
        onClick: handleDismiss,
      }}
    />
  );
};
