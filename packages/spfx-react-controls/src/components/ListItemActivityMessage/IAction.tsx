export interface IAction {
    access?: Record<string, unknown>;
    comment?: Record<string, unknown>;
    create?: Record<string, unknown>;
    delete?: Record<string, unknown>;
    edit?: Record<string, unknown>;
    mention?: Record<string, unknown>;
    move?: Record<string, unknown>;
    rename?: Record<string, unknown>;
    restore?: Record<string, unknown>;
    share?: Record<string, unknown>;
    version?: Record<string, unknown>;
}
