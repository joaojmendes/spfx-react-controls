 
import { atom } from 'jotai';
import { IAppGlobalState } from '../model/IAppGlobalState';

export const appGlobalStateAtom = atom<IAppGlobalState>({} as unknown as IAppGlobalState);
