import type { IHeroItem, IHeroRotation } from '../components/Hero/IHeroProps';

export type { IHeroItem, IHeroRotation } from '../components/Hero/IHeroProps';

export interface IUseHeroRotationOptions {
  /** Full pool of hero items provided by the consumer. */
  items: IHeroItem[];
  /** Number of visible slots the layout displays at one time. */
  slots: number;
  /** Optional rotation configuration (interval, auto-start, etc.). */
  rotation?: IHeroRotation;
}
