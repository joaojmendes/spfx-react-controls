import * as React from "react";

import {
  Caption1,
  Menu,
  MenuButton,
  MenuPopover,
  MenuProps,
  MenuTrigger,
  Tooltip,
  tokens,
} from "@fluentui/react-components";
import {
  Settings20Filled,
  Settings20Regular,
  bundleIcon,
} from "@fluentui/react-icons";

 
import { css } from "@emotion/css";
import { useDashboardStrings } from "../../localization";
import { RenderLabel } from "../RenderLabel";
 

export interface ISelectZoomProps {
  IsOpen: boolean;
  onChange?: (value: { spanCols: number; spanRows: number }) => void;
  values: { spanCols: number; spanRows: number };
  maxCols: number;
  maxRows: number;
}

const useStyles = (): {
  gridContainer: string;
  cell: string;
  hoveredCell: string;
  selectedCell: string;
  menuPopover: string;
  bottomText: string;
  zoomContainer: string;
} => ({
  gridContainer: css`
    display: grid;
    gap: 4px;
    padding: 8px;
    justify-content: center;
  `,
  cell: css`
    width: 30px;
    height: 30px;
    border: 1px solid ${tokens.colorNeutralStroke1};
    background-color: ${tokens.colorNeutralBackground1};
    cursor: pointer;
    transition: background-color 150ms ease, transform 150ms ease;
    will-change: background-color, transform;
  `,
  hoveredCell: css`
    background-color: ${tokens.colorNeutralBackground1Hover};
    transform: scale(1.05);
  `,
  selectedCell: css`
    background-color: ${tokens.colorNeutralBackground1Selected};
  `,
  menuPopover: css`
    min-width: fit-content;
    max-height: min(70vh, 520px);
    overflow-y: auto;
    overflow-x: hidden;
  `,
  bottomText: css`
    padding-left: 8px;
    padding-right: 8px;
  `,
  zoomContainer: css({
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: '6px',
    width: '100%',
    boxSizing: 'border-box',
    
    padding: '8px 0px',
    
  }),
});

export const SelectZoom: React.FunctionComponent<ISelectZoomProps> = (
  props: React.PropsWithChildren<ISelectZoomProps>
) => {
  const { onChange, values: defaultValues, maxCols, maxRows } = props;
  const Settings = bundleIcon(Settings20Filled, Settings20Regular);
  const styles = useStyles();
  const dashboardStrings = useDashboardStrings();

  const [values, setValues] = React.useState(defaultValues);
  const [hovered, setHovered] = React.useState<{
    spanCols: number;
    spanRows: number;
  } | null>(null);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setValues(defaultValues);
  }, [defaultValues]);

  const onOpenChange: MenuProps["onOpenChange"] = (_, data) => {
    setOpen(data.open);
    setHovered(null);
  };

  const handleCellClick = (row: number, col: number):void => {
    const newValues = { spanCols: col + 1, spanRows: row + 1 };
    setValues(newValues);
    onChange?.(newValues);
    setOpen(false);
  };

  const handleCellHover = (row: number, col: number):void => {
    setHovered({ spanCols: col + 1, spanRows: row + 1 });
  };

  const handleMouseLeave = ():void => {
    setHovered(null);
  };

  const renderGridCells = (): React.ReactNode[] => {
    const cells: React.ReactNode[] = [];
    for (let row = 0; row < maxRows; row++) {
      for (let col = 0; col < maxCols; col++) {
        const isSelected = row < values.spanRows && col < values.spanCols;
        const isHovered =
          hovered && row < hovered.spanRows && col < hovered.spanCols;
        cells.push(
          <div
            key={`${row}-${col}`}
            role="gridcell"
            tabIndex={0}
            aria-label={dashboardStrings.setSpanTo
              .replace('{0}', String(col + 1))
              .replace('{1}', String(row + 1))}
            aria-selected={isSelected}
            className={`${styles.cell} ${isHovered ? styles.hoveredCell : ""} ${
              isSelected ? styles.selectedCell : ""
            }`}
            onMouseEnter={() => handleCellHover(row, col)}
            onClick={() => handleCellClick(row, col)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleCellClick(row, col); }}}
            onFocus={() => handleCellHover(row, col)}
          />
        );
      }
    }
    return cells;
  };

  // Compute popover width dynamically
  const popoverWidth = React.useMemo(() => (30 * maxCols) + (4 * (maxCols - 1)) + 32, [maxCols]); // 30px for each cell, 4px gap, and 32px padding (16 left and right)

  return (
    <Menu open={open} onOpenChange={onOpenChange}>
      <MenuTrigger disableButtonEnhancement>
        <Tooltip content={dashboardStrings.configure} relationship="label">
          <MenuButton
            icon={<Settings />}
            size="small"
            appearance="transparent"
          />
        </Tooltip>
      </MenuTrigger>

      <MenuPopover
        className={styles.menuPopover}
        style={{ width: `${popoverWidth}px`, minWidth: "120px", padding: 8 }}
      >
        <div
          className={styles.zoomContainer}        
        >
          <RenderLabel
            label={`${dashboardStrings.span} (${values.spanCols} × ${values.spanRows})`}
           
          />
        </div>

        {/* Grid */}
        <div
          className={styles.gridContainer}
          style={{
            gridTemplateColumns: `repeat(${maxCols}, 30px)`,
            gridTemplateRows: `repeat(${maxRows}, 30px)`,
          }}
          onMouseLeave={handleMouseLeave}
        >
          {renderGridCells()}
        </div>

        <Caption1 className={styles.bottomText}>{dashboardStrings.clickToSetSpan}</Caption1>
      </MenuPopover>
    </Menu>
  );
};
