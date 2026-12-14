import { css } from '@emotion/css';

export interface IUserCardStyles {
  root: string;
  personContainer: string;
  textStyle: string;
  spinnerContainer: string;
}

export const useUserCardStyles = (): IUserCardStyles => {
  return {
    root: css({
      display: "flex",
      flexDirection: "row",
      justifyContent: "flex-start",
      alignItems: "flex-start",
      width: "fit-content",
      gap: "10px",
      '&[data-fui-focus-within]:focus-within::after': {
        borderWidth: "0px",
      },
    }),
    
    personContainer: css({
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-start",
      alignItems: "flex-start",
      width: "100%",
      maxWidth: "100%",
      overflow: "hidden",
      paddingBottom: "0px",
    }),
    
    textStyle: css({
      width: "100%",
      maxWidth: "100%",
      overflow: "hidden",
      display: "-webkit-box",
      WebkitLineClamp: "1",
      WebkitBoxOrient: "vertical",
      paddingBottom: "0px",
      textAlign: "start",
      wordBreak: "break-all",
      textOverflow: "ellipsis",
      textOverlay: "hidden",
    }),
    
    spinnerContainer: css({
      display: "flex",
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      width: "100%",
    }),
  };
};
