import React from 'react';
import { Text, Spinner, mergeClasses } from '@fluentui/react-components';
import { Checkmark12Regular } from '@fluentui/react-icons';
import { IStepperStepProps } from './IStepperProps';
import { useStepperStepStyles, StepState } from './useStepperStepStyles';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';

/** @internal Props injected by the Stepper parent */
export interface IStepperStepInternalProps extends IStepperStepProps {
  __step?: number;
  __state?: StepState;
  __color?: string;
  __iconSize?: number;
  __orientation?: 'horizontal' | 'vertical';
  __iconPosition?: 'left' | 'right';
  __completedIcon?: React.ReactNode;
  __progressIcon?: React.ReactNode;
  __allowClick?: boolean;
  __onStepClick?: (stepIndex: number) => void;
  __isLast?: boolean;
  __separatorActive?: boolean;
}

export const StepperStep: React.FC<IStepperStepInternalProps> = React.memo(
  ({
    label,
    description,
    icon,
    completedIcon,
    progressIcon,
    color,
    withIcon = true,
    allowStepSelect = true,
    loading = false,
    children: _children,
    className,
    style,
    __step = 0,
    __state = 'stepInactive',
    __color,
    __iconSize = 34,
    __orientation = 'horizontal',
    __iconPosition = 'left',
    __completedIcon,
    __progressIcon,
    __allowClick = false,
    __onStepClick,
    __isLast = false,
    __separatorActive = false,
  }) => {
    const stepColor = color || __color;
    const canClick = __allowClick && allowStepSelect;
    const commonStrings = useCommonStrings();

    const styles = useStepperStepStyles({
      iconSize: __iconSize,
      state: __state,
      color: stepColor,
      orientation: __orientation,
      iconPosition: __iconPosition,
      allowClick: canClick,
      isLast: __isLast,
      separatorActive: __separatorActive,
    });

    const handleClick = React.useCallback(() => {
      if (canClick && __onStepClick) {
        __onStepClick(__step);
      }
    }, [canClick, __onStepClick, __step]);

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent) => {
        if ((e.key === 'Enter' || e.key === ' ') && canClick && __onStepClick) {
          e.preventDefault();
          __onStepClick(__step);
        }
      },
      [canClick, __onStepClick, __step],
    );

    const renderIcon = (): React.ReactNode => {
      if (!withIcon) return null;

      if (loading) {
        return <Spinner size="tiny" />;
      }

      if (__state === 'stepCompleted') {
        return completedIcon || __completedIcon || <Checkmark12Regular />;
      }

      if (__state === 'stepProgress' && (progressIcon || __progressIcon)) {
        return progressIcon || __progressIcon;
      }

      if (icon) return icon;

      return <Text size={200} weight="bold">{__step + 1}</Text>;
    };

    return (
      <div
        className={mergeClasses(styles.step, className)}
        style={style}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        {...(canClick ? { role: 'button' } : {})}
        tabIndex={canClick ? 0 : undefined}
        {...(canClick
          ? {
              'aria-label': commonStrings.step
                ?.replace('{0}', String(__step + 1))
                .replace('{1}', typeof label === 'string' ? `: ${label}` : ''),
            }
          : {})}
      >
        <div className={styles.stepHeader}>
          <div className={styles.stepIcon}>{renderIcon()}</div>
          {!__isLast && <div className={styles.separator} />}
        </div>
        {(label || description) && (
          <div className={styles.stepBody}>
            {label && (
              <Text weight="semibold" size={300} className={styles.stepLabel}>
                {label}
              </Text>
            )}
            {description && (
              <Text size={200} className={styles.stepDescription}>
                {description}
              </Text>
            )}
          </div>
        )}
      </div>
    );
  },
);

StepperStep.displayName = 'StepperStep';
