import { tokens } from '@fluentui/react-components';

export const PHOTO_ALBUM_DEFAULT_BREAKPOINTS = [1200, 600, 300, 0] as const;
export const PHOTO_ALBUM_DEFAULT_SSR_BREAKPOINTS = [320, 600, 900, 1200, 1600] as const;
export const PHOTO_ALBUM_DEFAULT_SPACING = [20, 15, 10, 5] as const;
export const PHOTO_ALBUM_DEFAULT_COLUMNS = [5, 4, 3, 2] as const;
export const PHOTO_ALBUM_DEFAULT_PADDING = 0;
export const PHOTO_ALBUM_MAX_SCROLLBAR_WIDTH = 20;
export const PHOTO_ALBUM_DEFAULT_INFINITE_SCROLL_AREA_HEIGHT = 'min(70vh, 44rem)';
export const PHOTO_ALBUM_INFINITE_SCROLL_LOAD_THRESHOLD = 0.96;

export const PHOTO_ALBUM_FOCUS_OUTLINE = `${tokens.strokeWidthThick} solid ${tokens.colorStrokeFocus2}`;
