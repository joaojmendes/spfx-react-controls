export interface IUserActor {
    email: string;
    displayName: string;
    self: Record<string, unknown>;
    userPrincipalName: string;
}
