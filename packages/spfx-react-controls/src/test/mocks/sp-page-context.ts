interface IPermissionValue {
  High: number;
  Low: number;
}

export class SPPermission {
  public static readonly emptyMask = new SPPermission({ High: 0, Low: 0 });
  public static readonly viewListItems = new SPPermission({
    High: 0,
    Low: 1 << 0,
  });
  public static readonly addListItems = new SPPermission({
    High: 0,
    Low: 1 << 1,
  });
  public static readonly editListItems = new SPPermission({
    High: 0,
    Low: 1 << 2,
  });
  public static readonly deleteListItems = new SPPermission({
    High: 0,
    Low: 1 << 3,
  });
  public static readonly viewPages = new SPPermission({
    High: 0,
    Low: 1 << 12,
  });
  public static readonly addAndCustomizePages = new SPPermission({
    High: 0,
    Low: 1 << 13,
  });
  public static readonly manageLists = new SPPermission({
    High: 0,
    Low: 1 << 10,
  });
  public static readonly manageWeb = new SPPermission({
    High: 0,
    Low: 1 << 30,
  });
  public static readonly fullMask = new SPPermission({
    High: 0xffffffff,
    Low: 0xffffffff,
  });

  private readonly permissionValue: IPermissionValue;

  public constructor(value: IPermissionValue) {
    this.permissionValue = value;
  }

  public get value(): IPermissionValue {
    return this.permissionValue;
  }

  public hasPermission(requestedPermission: SPPermission): boolean {
    const requested = requestedPermission.value;
    return (
      (this.permissionValue.High & requested.High) === requested.High &&
      (this.permissionValue.Low & requested.Low) === requested.Low
    );
  }

  public hasAnyPermissions(...requestedPermissions: SPPermission[]): boolean {
    return requestedPermissions.some((permission) =>
      this.hasPermission(permission),
    );
  }

  public hasAllPermissions(...requestedPermissions: SPPermission[]): boolean {
    return requestedPermissions.every((permission) =>
      this.hasPermission(permission),
    );
  }
}

export default SPPermission;

