import * as React from "react";

import {
  Field,
  Menu,
  MenuButton,
  MenuDivider,
  MenuGroup,
  MenuGroupHeader,
  MenuItem,
  MenuItemCheckbox,
  MenuItemRadio,
  MenuList,
  MenuPopover,
  MenuProps,
  MenuTrigger,
  Theme,
} from "@fluentui/react-components";

import { ButtonMenuItemType, IButtonMenuOption } from "./IButtonMenuOption";
import { useButtonMenuStrings } from "../../hooks/useLocalizationStrings";

export interface IButtonMenuStyles {
  root?: React.CSSProperties;
  menulist?: React.CSSProperties;
  menuitem?: React.CSSProperties;
}

export interface IButtonMenuRenderHelpers {
  /** True when the option is currently part of the selection. */
  isSelected: boolean;
  /** True when the menu is rendering this item as disabled. */
  isDisabled: boolean;
  /** Resolved item type after considering per-option override and `defaultItemType`. */
  itemType: ButtonMenuItemType;
}

export interface IButtonMenuProps {
  /** Single-selection / "item" mode callback. Called with the clicked option. */
  onSelected?: (option: IButtonMenuOption) => void;
  /** Multi-selection callback (checkbox mode). Receives the full set of selected options. */
  onSelectionChange?: (selectedOptions: IButtonMenuOption[]) => void;
  /** Controlled selected option for radio mode. */
  value?: IButtonMenuOption;
  /** Controlled selected keys for checkbox mode. */
  selectedKeys?: string[];
  label?: string;
  /**
   * Fixed text rendered inside the trigger button.
   * - Required for `checkbox` mode and `divider/header`-only menus.
   * - In `radio` and `item` modes, when omitted the button reflects the selected/last-clicked option.
   */
  buttonText?: string;
  /**
   * Icon rendered in the trigger button.
   * When provided without `buttonText`, the button renders as icon-only (no visible label).
   * The `label` prop is used as `aria-label` for accessibility in this mode.
   */
  icon?: React.ReactElement;
  styles?: React.CSSProperties | IButtonMenuStyles;
  theme?: Theme;
  options: IButtonMenuOption[];
  /** Default control to render for items that do not specify `itemType`. Defaults to `'radio'`. */
  defaultItemType?: ButtonMenuItemType;
  apparence?: "primary" | "subtle" | "outline" | "transparent" | "secondary";
  shape?: "circular" | "square";
  size?: "small" | "medium" | "large";
  /**
   * Optional renderer for menu items. Return `defaultRender()` to fall back to
   * the standard Fluent control for the resolved `itemType`.
   */
  onRenderItem?: (
    option: IButtonMenuOption,
    defaultRender: () => React.ReactNode,
    helpers: IButtonMenuRenderHelpers
  ) => React.ReactNode;
}

const isSelectableType = (t: ButtonMenuItemType): t is "radio" | "checkbox" | "item" =>
  t === "radio" || t === "checkbox" || t === "item";

export const ButtonMenu: React.FunctionComponent<IButtonMenuProps> = (
  props: React.PropsWithChildren<IButtonMenuProps>
) => {
  const {
    onSelected,
    onSelectionChange,
    value,
    selectedKeys,
    styles,
    options,
    apparence,
    shape,
    label,
    buttonText,
    icon,
    size,
    defaultItemType = "radio",
    onRenderItem,
  } = props;
  const strings = useButtonMenuStrings();

  const hasFixedButtonText = !!buttonText;

  const hasSlotStyles =
    !!styles &&
    typeof styles === "object" &&
    ("root" in styles || "menulist" in styles || "menuitem" in styles);

  const rootStyles = hasSlotStyles
    ? (styles as IButtonMenuStyles).root
    : (styles as React.CSSProperties | undefined);

  const menuListStyles = hasSlotStyles
    ? (styles as IButtonMenuStyles).menulist
    : undefined;

  const menuItemStyles = hasSlotStyles
    ? (styles as IButtonMenuStyles).menuitem
    : undefined;

  const resolveItemType = React.useCallback(
    (option: IButtonMenuOption): ButtonMenuItemType =>
      option.itemType ?? defaultItemType,
    [defaultItemType]
  );

  // ---------- Initial single-selection (radio / item modes) ----------
  const initialSingle = React.useMemo<IButtonMenuOption | undefined>(() => {
    if (hasFixedButtonText) return undefined;
    if (value) return value;
    const firstSelectable = options?.find(
      (o) => isSelectableType(resolveItemType(o)) && o.key
    );
    const presetSelected = options?.find(
      (o) => isSelectableType(resolveItemType(o)) && o.selected
    );
    return presetSelected ?? firstSelectable;
  }, [hasFixedButtonText, value, options, resolveItemType]);

  // Last-clicked option (used for radio + item modes when buttonText is not fixed)
  const [lastSelected, setLastSelected] = React.useState<IButtonMenuOption | undefined>(
    initialSingle
  );

  // ---------- Initial multi-selection (checkbox mode) ----------
  const initialChecked = React.useMemo<string[]>(() => {
    if (selectedKeys) return selectedKeys;
    return (options ?? [])
      .filter((o) => resolveItemType(o) === "checkbox" && o.selected && o.key)
      .map((o) => o.key);
  }, [selectedKeys, options, resolveItemType]);

  const [checkedKeys, setCheckedKeys] = React.useState<string[]>(initialChecked);
  const radioKey = !hasFixedButtonText && lastSelected && resolveItemType(lastSelected) === "radio"
    ? lastSelected.key
    : undefined;

  const checkedValues: Record<string, string[]> = {
    radio: radioKey ? [radioKey] : [],
    checkbox: checkedKeys,
  };

  const fieldRef = React.useRef<HTMLDivElement>(null);

  // Sync controlled props
  React.useEffect(() => {
    if (hasFixedButtonText) {
      setLastSelected(undefined);
      return;
    }
    setLastSelected(initialSingle);
  }, [hasFixedButtonText, initialSingle]);

  React.useEffect(() => {
    if (selectedKeys) setCheckedKeys(selectedKeys);
  }, [selectedKeys]);

  // ---------- Trigger label / icon ----------
  const triggerLabel = React.useMemo<string>(() => {
    if (buttonText) return buttonText;
    if (lastSelected?.text) return lastSelected.text;
    return strings.noDataAvailable;
  }, [buttonText, lastSelected, strings.noDataAvailable]);

  const resolvedOptionIcon = !hasFixedButtonText ? lastSelected?.icon : undefined;
  const triggerIcon = icon ?? (React.isValidElement(resolvedOptionIcon) ? resolvedOptionIcon : undefined);
  const isIconOnly = !!icon && !buttonText;

  // ---------- Open state ----------
  const [open, setOpen] = React.useState(false);
  const onOpenChange: MenuProps["onOpenChange"] = React.useCallback(
    (_e: unknown, data: { open: boolean }) => setOpen(data.open),
    []
  );

  // ---------- Selection plumbing ----------
  const onCheckedValueChange: MenuProps["onCheckedValueChange"] = React.useCallback(
    (
      _e: unknown,
      { name, checkedItems }: { name: string; checkedItems: string[] }
    ) => {
      if (name === "radio") {
        const newKey = checkedItems[0];
        const resolved = options.find((o) => o.key === newKey);
        if (!resolved) return;
        if (!hasFixedButtonText) setLastSelected(resolved);
        onSelected?.(resolved);
        return;
      }
      if (name === "checkbox") {
        setCheckedKeys(checkedItems);
        const resolvedAll = checkedItems
          .map((k: string) => options.find((o) => o.key === k))
          .filter(Boolean) as IButtonMenuOption[];
        onSelectionChange?.(resolvedAll);
      }
    },
    [hasFixedButtonText, options, onSelected, onSelectionChange]
  );

  const onItemClick = React.useCallback(
    (option: IButtonMenuOption) => {
      if (!hasFixedButtonText) setLastSelected(option);
      onSelected?.(option);
    },
    [hasFixedButtonText, onSelected]
  );

  // ---------- Default per-item renderers ----------
  const renderDefault = React.useCallback(
    (option: IButtonMenuOption, type: ButtonMenuItemType): React.ReactNode => {
      const commonStyle = menuItemStyles;
      switch (type) {
        case "divider":
          return <MenuDivider key={`divider-${option.key}`} />;
        case "header":
          return (
            <MenuGroupHeader key={`header-${option.key}`}>{option.text}</MenuGroupHeader>
          );
        case "checkbox":
          return (
            <MenuItemCheckbox
              key={option.key}
              name="checkbox"
              value={option.key}
              icon={option.icon}
              disabled={option.disabled}
              secondaryContent={option.secondaryContent as string | undefined}
              style={commonStyle}
            >
              {option.text}
            </MenuItemCheckbox>
          );
        case "item":
          return (
            <MenuItem
              key={option.key}
              icon={option.icon}
              disabled={option.disabled}
              secondaryContent={option.secondaryContent as string | undefined}
              onClick={() => onItemClick(option)}
              style={commonStyle}
            >
              {option.text}
            </MenuItem>
          );
        case "radio":
        default:
          return (
            <MenuItemRadio
              key={option.key}
              name="radio"
              value={option.key}
              icon={option.icon}
              disabled={option.disabled}
              secondaryContent={option.secondaryContent as string | undefined}
              style={commonStyle}
            >
              {option.text}
            </MenuItemRadio>
          );
      }
    },
    [menuItemStyles, onItemClick]
  );

  const renderOption = React.useCallback(
    (option: IButtonMenuOption): React.ReactNode => {
      const type = resolveItemType(option);
      const isSelected =
        type === "radio"
          ? radioKey === option.key
          : type === "checkbox"
          ? checkedKeys.includes(option.key)
          : false;
      const helpers: IButtonMenuRenderHelpers = {
        isSelected,
        isDisabled: !!option.disabled,
        itemType: type,
      };
      const defaultRender = () => renderDefault(option, type);
      if (onRenderItem && type !== "divider" && type !== "header") {
        const node = onRenderItem(option, defaultRender, helpers);
        return <React.Fragment key={option.key}>{node}</React.Fragment>;
      }
      return defaultRender();
    },
    [resolveItemType, radioKey, checkedKeys, onRenderItem, renderDefault]
  );

  // Group consecutive items under their preceding header (so MenuGroup wraps them).
  const renderedChildren = React.useMemo<React.ReactNode[]>(() => {
    const out: React.ReactNode[] = [];
    let groupBuffer: { headerKey: string; nodes: React.ReactNode[] } | null = null;
    const flushGroup = () => {
      if (!groupBuffer) return;
      out.push(
        <MenuGroup key={`group-${groupBuffer.headerKey}`}>{groupBuffer.nodes}</MenuGroup>
      );
      groupBuffer = null;
    };
    options?.forEach((option) => {
      const type = resolveItemType(option);
      if (type === "header") {
        flushGroup();
        groupBuffer = {
          headerKey: option.key || `${out.length}`,
          nodes: [renderOption(option)],
        };
        return;
      }
      const node = renderOption(option);
      if (groupBuffer) groupBuffer.nodes.push(node);
      else out.push(node);
    });
    flushGroup();
    return out;
  }, [options, resolveItemType, renderOption]);

  return (
    <Field label={label} style={rootStyles} ref={fieldRef}>
      <Menu
        open={open}
        onOpenChange={onOpenChange}
        positioning={{ offset: 3 }}
        checkedValues={checkedValues}
        onCheckedValueChange={onCheckedValueChange}
      >
        <MenuTrigger disableButtonEnhancement>
          <MenuButton
            shape={shape ?? "circular"}
            icon={triggerIcon}
            appearance={apparence ?? "secondary"}
            size={size ?? "medium"}
            aria-label={isIconOnly ? (label ?? triggerLabel) : undefined}
          >
            {!isIconOnly && triggerLabel}
          </MenuButton>
        </MenuTrigger>

        <MenuPopover
          style={{
            minWidth: fieldRef.current?.offsetWidth,
            ...menuListStyles
          }}
        >
          <MenuList>{renderedChildren}</MenuList>
        </MenuPopover>
      </Menu>
    </Field>
  );
};
