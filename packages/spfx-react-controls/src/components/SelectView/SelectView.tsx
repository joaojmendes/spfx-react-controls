import React, { useEffect, useState } from "react";

import { ButtonMenu } from "../ButtonMenu/ButtonMenu";
import { IButtonMenuOption } from "../ButtonMenu/IButtonMenuOption";
import { Label } from "@fluentui/react-components";
import { Stack } from "../Stack";

export interface SelectViewProps {
  onChange: (value: string) => void;
  defaultKey?: string;
  label?: string;
  minWidth?: number | string;
  styles?: React.CSSProperties;
  options: IButtonMenuOption[];
}

export const SelectView: React.FC<SelectViewProps> = ({
  onChange,
  defaultKey,
  label,
  options: baseOptions = [],
  minWidth,
  styles,
}) => {
  const [options, setOptions] = useState<IButtonMenuOption[]>(() => {
    return baseOptions.map((option) => ({
      ...option,
      selected: option.key === (defaultKey ?? "status"),
    }));
  });

  useEffect(() => {
    const selectedOption = options.find((opt) => opt.selected);
    if (selectedOption) {
      onChange(selectedOption.key);
    }
  }, []); // Run once on mount

  const handleSelect = React.useCallback(
    (selected: IButtonMenuOption) => {
      const updatedOptions = options.map((option) => ({
        ...option,
        selected: option.key === selected.key,
      }));
      setOptions(updatedOptions);
      onChange(selected.key);
    },
    [options, onChange],
  );

  return (
    <Stack gap="s">
      {label && <Label>{label}</Label>}
      <ButtonMenu
        options={options}
        onSelected={handleSelect}
        styles={minWidth ? { minWidth } : (styles ?? {})}
      />
    </Stack>
  );
};

export default SelectView;
