import * as React from "react";
import {
  Button,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
} from "@fluentui/react-components";
import {
  AddRegular,
  ArrowClockwiseRegular,
  CopyRegular,
  DeleteRegular,
  EditRegular,
  MoreHorizontalRegular,
  OpenRegular,
} from "@fluentui/react-icons";
import type {
  ITermSetNavigationAction,
  TermSetNavigationTerm,
} from "./ITermSetNavigationProps";
import type { ITermSetNavigationStyles } from "./useTermSetNavigationStyles";

export interface ITermSetNavigationActionsProps {
  actions: ITermSetNavigationAction[];
  term: TermSetNavigationTerm;
  ariaLabel: string;
  disabled?: boolean;
  styles: ITermSetNavigationStyles;
  onAction: (term: TermSetNavigationTerm, key: string) => void;
}

const getLegacyActionIcon = (
  iconName: string | undefined,
): React.ReactElement | undefined => {
  switch (iconName?.toLowerCase()) {
    case "add":
    case "create":
      return <AddRegular />;
    case "adit":
    case "edit":
      return <EditRegular />;
    case "delete":
    case "remove":
      return <DeleteRegular />;
    case "copy":
    case "duplicate":
      return <CopyRegular />;
    case "open":
      return <OpenRegular />;
    case "refresh":
      return <ArrowClockwiseRegular />;
    default:
      return undefined;
  }
};

const getActionIcon = (
  action: ITermSetNavigationAction,
): React.ReactElement | undefined =>
  React.isValidElement(action.icon)
    ? action.icon
    : getLegacyActionIcon(action.iconProps?.iconName);

const isDangerAction = (action: ITermSetNavigationAction): boolean =>
  ["delete", "remove"].includes(action.key.toLowerCase());

export const TermSetNavigationActions: React.FC<
  ITermSetNavigationActionsProps
> = ({ actions, term, ariaLabel, disabled, styles, onAction }) => (
  <Menu>
    <MenuTrigger disableButtonEnhancement>
      <Button
        appearance="subtle"
        shape="circular"
        size="medium"
        className={styles.actionButton}
        icon={<MoreHorizontalRegular />}
        disabled={disabled}
        aria-label={ariaLabel}
        title={ariaLabel}
      />
    </MenuTrigger>
    <MenuPopover>
      <MenuList>
        {actions.map((action) => (
          <MenuItem
            key={action.key}
            icon={getActionIcon(action)}
            disabled={action.disabled}
            className={isDangerAction(action) ? styles.dangerAction : undefined}
            onClick={() => onAction(term, action.key)}
          >
            {action.text}
          </MenuItem>
        ))}
      </MenuList>
    </MenuPopover>
  </Menu>
);

TermSetNavigationActions.displayName = "TermSetNavigationActions";
