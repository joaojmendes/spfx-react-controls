import React, { Children, cloneElement, useMemo } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { IStepperProps, IStepperStepProps } from './IStepperProps';
import { useStepperStyles } from './useStepperStyles';
import { StepperStep, IStepperStepInternalProps } from './StepperStep';
import { StepperCompleted } from './StepperCompleted';
import { StepState } from './useStepperStepStyles';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';

const StepperBase: React.FC<IStepperProps> = React.memo(
  ({
    children,
    active,
    onStepClick,
    color,
    iconSize = 34,
    orientation = 'horizontal',
    iconPosition = 'left',
    allowNextStepsSelect = true,
    completedIcon,
    progressIcon,
    className,
    style,
  }) => {
    const styles = useStepperStyles({ orientation, iconSize, iconPosition });
    const commonStrings = useCommonStrings();

    const { stepElements, completedContent, activeStepContent } = useMemo(() => {
      const steps: React.ReactNode[] = [];
      let completed: React.ReactNode = null;
      let activeContent: React.ReactNode = null;
      let stepIndex = 0;

      Children.forEach(children, (child) => {
        if (!React.isValidElement(child)) return;

        // Detect StepperCompleted marker
        if ((child.type as React.FC)?.displayName === 'StepperCompleted') {
          completed = (child.props as { children?: React.ReactNode }).children;
          return;
        }

        const currentIndex = stepIndex;
        const state: StepState =
          currentIndex < active
            ? 'stepCompleted'
            : currentIndex === active
              ? 'stepProgress'
              : 'stepInactive';

        const canClick =
          !!onStepClick &&
          (state === 'stepCompleted' || (allowNextStepsSelect && state === 'stepInactive') || state === 'stepProgress');

        const cloned = cloneElement(child as React.ReactElement<IStepperStepInternalProps>, {
          key: currentIndex,
          __step: currentIndex,
          __state: state,
          __color: color,
          __iconSize: iconSize,
          __orientation: orientation,
          __iconPosition: iconPosition,
          __completedIcon: completedIcon,
          __progressIcon: progressIcon,
          __allowClick: canClick,
          __onStepClick: onStepClick,
          __isLast: false,
          __separatorActive: currentIndex < active,
        });

        // Collect step content for the active step
        const childProps = child.props as IStepperStepProps;
        if (currentIndex === active && childProps.children) {
          activeContent = childProps.children;
        }

        steps.push(cloned);
        stepIndex++;
      });

      return { stepElements: steps, completedContent: completed, activeStepContent: activeContent };
    }, [children, active, onStepClick, color, iconSize, orientation, iconPosition, allowNextStepsSelect, completedIcon, progressIcon]);

    // Mark the last step
    const finalSteps = useMemo(() => {
      if (stepElements.length === 0) return stepElements;
      return stepElements.map((step, index) => {
        if (index === stepElements.length - 1 && React.isValidElement(step)) {
          return cloneElement(step as React.ReactElement<IStepperStepInternalProps>, {
            __isLast: true,
          });
        }
        return step;
      });
    }, [stepElements]);

    const showCompleted = active >= stepElements.length && completedContent;

    return (
      <div className={mergeClasses(styles.root, className)} style={style}>
        <div className={styles.steps} role="group" {...{ 'aria-label': commonStrings.progressSteps }}>
          {finalSteps}
        </div>
        {(showCompleted || activeStepContent) && (
          <div className={styles.content}>
            {showCompleted ? completedContent : activeStepContent}
          </div>
        )}
      </div>
    );
  },
);

StepperBase.displayName = 'Stepper';

export const Stepper = Object.assign(StepperBase, {
  Step: StepperStep as unknown as React.FC<IStepperStepProps>,
  Completed: StepperCompleted,
});
