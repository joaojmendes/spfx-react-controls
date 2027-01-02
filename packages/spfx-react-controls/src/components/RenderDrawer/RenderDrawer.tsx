import * as React from 'react';

import {
  OverlayDrawer,
  InlineDrawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerHeaderTitle,
} from '@fluentui/react-components';

export interface IRenderDrawerProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string | React.ReactNode;
  headerActions?: JSX.Element;
  footerActions?: JSX.Element;
  size?: "small" | "medium" | "large" | "full";
  separator?: boolean;
  type?: "overlay" | "inline";
  /** Use "non-modal" to keep the page usable while an overlay drawer is open. */
  modalType?: "modal" | "non-modal" | "alert";
  style?: React.CSSProperties;
  children: React.ReactNode;
  position?: "start" | "end";
  classNameHeader?: string;
  classNameBody?: string;
  classNameFooter?: string;
}

export const RenderDrawer: React.FunctionComponent<IRenderDrawerProps> = (
  props: React.PropsWithChildren<IRenderDrawerProps>
) => {
  const {
    isOpen,
    onOpenChange,
    title,
    headerActions,
    footerActions,
    size,
    separator,
    type,
    modalType,
    style,
    children,
    position,
    classNameHeader = "",
    classNameBody = "",
    classNameFooter = "",
  } = props;

  const handleOpenChange = React.useCallback(
    (_ev: React.SyntheticEvent<HTMLElement>, data: { open: boolean }) => {
      if (onOpenChange) {
        onOpenChange(data.open);
      }
    },
    [onOpenChange]
  );

  const drawerContent = (
    <>
      <DrawerHeader className={classNameHeader}>
        <DrawerHeaderTitle style={{ width: "100%" }} action={headerActions}>
          {title}
        </DrawerHeaderTitle>
      </DrawerHeader>
      <DrawerBody className={classNameBody}>{children}</DrawerBody>
      <DrawerFooter className={classNameFooter}>{footerActions}</DrawerFooter>
    </>
  );

  if (type === "inline") {
    return (
      <InlineDrawer
        separator={separator}
        open={isOpen}
        size={size}
        style={style}
        position={position}
      >
        {drawerContent}
      </InlineDrawer>
    );
  }

  return (
    <OverlayDrawer
      open={isOpen}
      onOpenChange={handleOpenChange}
      modalType={modalType}
      size={size}
      style={style}
      position={position}
    >
      {drawerContent}
    </OverlayDrawer>
  );
};
