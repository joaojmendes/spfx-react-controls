import * as React from "react";
import { Button, Tooltip } from "@fluentui/react-components";
import { Icon } from "@iconify/react/dist/iconify.js";
import type {
  IDashboardCardAction,
  IDashboardCardActionState,
  IDashboardCardSpan,
} from "./IDashboardCard";
import { Stack } from "../Stack";
import { SelectZoom } from "./SelectZoom";
import { useDashboardStyles } from "./useDashboardStyles";
import { useLogging } from "../../hooks";

export interface ICardActionsProps {
  actions: IDashboardCardAction[];
  cardId: string;
  showZoom?: boolean;
  span?: IDashboardCardSpan;
  maxCols?: number;
  maxSpanRows?: number;
  onResize?: (cardId: string, span: IDashboardCardSpan) => void;
  checkIfUserHasLicenseToRunActionFn?: (actionName: string) => Promise<boolean>;
}

const resolveActionIcon = (
  action: IDashboardCardAction,
  state?: IDashboardCardActionState,
): string =>
  state?.icon ??
  (state?.isActive ? (state.activeIcon ?? action.activeIcon) : undefined) ??
  (action.isActive ? action.activeIcon : undefined) ??
  action.icon;

export const CardActions: React.FC<ICardActionsProps> = ({
  actions,
  cardId,
  showZoom,
  span,
  maxCols,
  maxSpanRows,
  onResize,
  checkIfUserHasLicenseToRunActionFn,
}) => {
  const [actionLicenseState, setActionLicenseState] = React.useState<
    Record<string, boolean>
  >({});
  const [actionState, setActionState] = React.useState<
    Record<string, IDashboardCardActionState>
  >({});
  const styles = useDashboardStyles();
  const { error: logError } = useLogging();

  const handleActionClick = React.useCallback(
    (action: IDashboardCardAction) => {
      const nextState = action.onAction(cardId);

      if (nextState) {
        setActionState((currentState) => ({
          ...currentState,
          [action.type]: nextState,
        }));
      }
    },
    [cardId],
  );

  React.useEffect(() => {
    let isMounted = true;

    const checkLicenses = async (): Promise<void> => {
      const results = await Promise.all(
        actions.map(async (action) => {
          // No license required
          if (!action.checkIfUserHasLicense) {
            return [action.type, true] as const;
          }
          // License required, but no function was provided
          if (!checkIfUserHasLicenseToRunActionFn) {
            logError(
              `[CardActions] Missing license-check function for "${action.type}"`,
            );
            return [action.type, false] as const;
          }
          try {
            const hasLicense = await checkIfUserHasLicenseToRunActionFn(
              action.type,
            );

            return [action.type, hasLicense] as const;
          } catch (error) {
            logError(
              `[CardActions] License check failed for "${action.type}"`,
              error as Error,
            );
            return [action.type, false] as const;
          }
        }),
      );
      if (isMounted) {
        const nextState = Object.fromEntries(results);

        setActionLicenseState(nextState);
      }
    };

    void checkLicenses();

    return () => {
      isMounted = false;
    };
  }, [actions, checkIfUserHasLicenseToRunActionFn]);

  return (
    <Stack direction="horizontal" gap="xs" alignItems="center" wrap>
      {actions.map((action, index) => {
        const requiresLicense = action.checkIfUserHasLicense === true;
        const hasLicense = actionLicenseState[action.type];

        if (requiresLicense && hasLicense !== true) {
          return null;
        }

        const resolvedIcon = resolveActionIcon(
          action,
          actionState[action.type],
        );

        return (
          <Tooltip
            key={`${action.type}-${index}`}
            content={action.name}
            relationship="label"
          >
            <Button
              appearance="subtle"
              onClick={() => handleActionClick(action)}
              icon={
                action.imageUrl ? (
                  <img
                    src={action.imageUrl}
                    alt={action.name}
                    className={styles.actionImageIcon}
                  />
                ) : (
                  <Icon icon={resolvedIcon} width="16" height="16" />
                )
              }
            />
          </Tooltip>
        );
      })}

      {showZoom &&
        span &&
        maxCols !== undefined &&
        maxSpanRows !== undefined &&
        onResize && (
          <SelectZoom
            values={span}
            maxCols={maxCols}
            maxRows={maxSpanRows}
            IsOpen={false}
            onChange={(value) => onResize(cardId, value)}
          />
        )}
    </Stack>
  );
};

export default CardActions;
