import { css } from '@emotion/css';
 

export interface INewsStatsStyles {
  viewIcon: string;
  commentIcon: string;
 
  buttonIcon: string;
}

export const useNewsStatsStyles = (
  color: string,
  viewsColor: string,
  iconSize: number
): INewsStatsStyles => ({
  viewIcon: css({
    fontSize: iconSize,
    color: viewsColor,
    verticalAlign: 'middle',
  }),

  commentIcon: css({
    fontSize: iconSize - 2,
    color,
    verticalAlign: 'middle',
  }),



  buttonIcon: css({
    '&&': {
      fontSize: iconSize - 3,
      color,
      verticalAlign: 'middle',
       
    },
    
  }),
});
