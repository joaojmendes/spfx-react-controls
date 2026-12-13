import type { Presence, User } from '@microsoft/microsoft-graph-types';

export interface IUserInfo extends User {
  presence?: Presence;
  userPhoto?: string;
}

export interface IUserProfileState {
  user?: IUserInfo;
  loading: boolean;
  error?: Error;
}

export const EMPTY_USER_PROFILE_STATE: IUserProfileState = Object.freeze({
  user: undefined,
  loading: false,
});
