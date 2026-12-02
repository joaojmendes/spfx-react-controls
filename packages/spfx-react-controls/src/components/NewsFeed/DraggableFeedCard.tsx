import * as React from 'react';
import { tokens } from '@fluentui/react-components';
import { ReOrderDotsVertical16Regular } from '@fluentui/react-icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';

export interface IDraggableFeedCardProps {
  /** Unique id that matches the item id used in SortableContext. */
  id: string;
  /** When false the wrapper renders children as-is with no dnd behaviour. */
  draggable?: boolean;
  children: React.ReactNode;
  /** Additional style applied to the outer wrapper (e.g. grid column span). */
  wrapperStyle?: React.CSSProperties;
  /** Additional className applied to the outer wrapper (e.g. masonry item class). */
  wrapperClassName?: string;
}

/**
 * DraggableFeedCard
 *
 * A thin sortable wrapper around any news card.
 * When `draggable` is true it:
 *  - registers itself with @dnd-kit/sortable via `useSortable`
 *  - renders a drag handle (ReOrderDotsVertical icon) in the top-right corner,
 *    visible only on hover or while dragging
 *  - only attaches the pointer listeners to the handle so card clicks still work
 *  - applies CSS transform/transition during drag for smooth reordering
 */
export const DraggableFeedCard: React.FC<IDraggableFeedCardProps> = ({
  id,
  draggable = false,
  children,
  wrapperStyle,
  wrapperClassName,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const commonStrings = useCommonStrings();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: !draggable });

  const style: React.CSSProperties = {
    ...wrapperStyle,
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
    position: 'relative',
  };

  const handleVisible = isHovered || isDragging;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={wrapperClassName}
      onMouseEnter={draggable ? () => setIsHovered(true) : undefined}
      onMouseLeave={draggable ? () => setIsHovered(false) : undefined}
      {...attributes}
    >
      {draggable && (
        <div
          {...listeners}
          title={commonStrings.dragToReorder}
          aria-label={commonStrings.dragHandle}
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 10,
            cursor: isDragging ? 'grabbing' : 'grab',
            backgroundColor: tokens.colorNeutralBackgroundAlpha,
            backdropFilter: 'blur(6px)',
            border: `1px solid ${tokens.colorNeutralStroke2}`,
            borderRadius: tokens.borderRadiusMedium,
            width: 28,
            height: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: tokens.shadow8,
            lineHeight: 0,
            opacity: handleVisible ? 0.9 : 0,
            transform: handleVisible ? 'scale(1)' : 'scale(0.8)',
            transition: 'opacity 0.15s ease, transform 0.15s ease',
            touchAction: 'none',
            pointerEvents: handleVisible ? 'auto' : 'none',
          }}
        >
          <ReOrderDotsVertical16Regular
            style={{ color: tokens.colorNeutralForeground2 }}
          />
        </div>
      )}
      {children}
    </div>
  );
};
