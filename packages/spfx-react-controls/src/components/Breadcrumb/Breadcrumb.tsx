import { Button, Text, mergeClasses } from "@fluentui/react-components";
import React, { useEffect, useRef, useState } from "react";

import { ChevronRightRegular } from "@fluentui/react-icons";
import { IBreadcrumbItem } from "./IBreadcrumItem";
import { IBreadcrumbProps } from "./IBreadcrumProps";
import OverflowMenu from "./OverflowMenu"; // Import the OverflowMenu component
import { ResizeObserver } from "@juggle/resize-observer";
import { Stack as Stack } from "../Stack";
import { useBreadcrumStyles } from "./useBreadcrumStyles";

// Utility: Debounce function to limit ResizeObserver calls
const debounce = (func: (...args: any[]) => void, delay: number) => {
  let timeout: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
};

export const Breadcrumb: React.FC<IBreadcrumbProps> = ({
  items,
  maxWidth = "100%",
  styles: customStyles,
  theme,
  size = "medium",
  currentIndex = items.length - 1,
  className,
  itemStyles,
}) => {
  const { styles, getStyles } = useBreadcrumStyles();
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleItems, setVisibleItems] = useState<IBreadcrumbItem[]>(items);
  const [overflowItems, setOverflowItems] = useState<IBreadcrumbItem[]>([]);

  useEffect(() => {
    const updateVisibleItems = () => {
      if (!containerRef.current) return;

      const containerWidth = containerRef.current.offsetWidth;

      // Before layout (or in non-visual environments) the width is 0, so
      // render every item instead of collapsing the whole trail.
      if (containerWidth === 0) {
        setVisibleItems(items);
        setOverflowItems([]);
        return;
      }

      let currentWidth = 0;
      const visible: IBreadcrumbItem[] = [];
      const overflow: IBreadcrumbItem[] = [];

      items.forEach((item) => {
        const estimatedWidth = 80; // Estimate width for each item (adjust if necessary)
        if (currentWidth + estimatedWidth <= containerWidth - 50) {
          visible.push(item);
          currentWidth += estimatedWidth;
        } else {
          overflow.push(item);
        }
      });

      setVisibleItems(visible);
      setOverflowItems(overflow);
    };

    const handleResize = debounce(updateVisibleItems, 100);

    // Set up ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Initial update
    updateVisibleItems();

    // Cleanup observer on unmount
    return () => {
      resizeObserver.disconnect();
    };
  }, [items]);

  return (
    <div
      ref={containerRef}
      className={mergeClasses(styles.container, className)}
      style={{ maxWidth, ...customStyles }}
    >
      <Stack
        direction="horizontal"
        alignItems="center"
        justifyContent="flex-start"
      >
        {visibleItems.map((item, index) => {
          return (
            <React.Fragment key={item.label ?? `breadcrumb-${index}`}>
              {index === currentIndex ? (
                <Stack
                  direction="horizontal"
                  alignItems="center"
                  justifyContent="flex-start"
                  columnGap="5px"
                  overflow="hidden"
                >
                  {item.icon
                    ? React.cloneElement(item.icon, {
                        style: {
                          ...item.icon.props.style,
                          fontSize:
                            size === "large"
                              ? "20px"
                              : size === "medium"
                                ? "16px"
                                : "12px",
                          ...itemStyles?.icon,
                        },
                      })
                    : null}
                  <Text
                    key={item.label}
                    className={mergeClasses(
                      styles.breadcrumbItem,
                      getStyles(item, size),
                      getStyles(item, "current"),
                    )}
                    style={itemStyles?.text}
                    aria-current="page"
                  >
                    {item.label}
                  </Text>
                </Stack>
              ) : (
                <Button
                  icon={
                    item.icon
                      ? React.cloneElement(item.icon, {
                          style: {
                            ...item.icon.props.style,
                            ...itemStyles?.icon,
                          },
                        })
                      : null
                  }
                  key={item.label}
                  appearance="transparent"
                  size={size}
                  style={itemStyles?.button}
                  className={`${styles.breadcrumbItem}`}
                  onClick={item.onClick}
                >
                  <Text
                    className={getStyles(item, size)}
                    style={itemStyles?.text}
                  >
                    {item.label}
                  </Text>
                </Button>
              )}
              {index < visibleItems.length - 1 && (
                <ChevronRightRegular
                  style={{
                    fontSize:
                      size === "large"
                        ? "20px"
                        : size === "medium"
                          ? "16px"
                          : "12px",
                    ...itemStyles?.separator,
                  }}
                />
              )}
            </React.Fragment>
          );
        })}

        {overflowItems.length > 0 && (
          <OverflowMenu
            items={overflowItems}
            theme={theme}
            size={size}
            itemStyles={itemStyles}
          />
        )}
      </Stack>
    </div>
  );
};

export default Breadcrumb;
