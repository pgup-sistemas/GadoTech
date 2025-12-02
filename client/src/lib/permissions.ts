
export type UserRole = 'owner' | 'manager' | 'worker';

export interface Permission {
  animals: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
  health: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
  reports: {
    view: boolean;
    export: boolean;
  };
  users: {
    invite: boolean;
    manage: boolean;
  };
  settings: {
    edit: boolean;
  };
}

export const ROLE_PERMISSIONS: Record<UserRole, Permission> = {
  owner: {
    animals: { create: true, read: true, update: true, delete: true },
    health: { create: true, read: true, update: true, delete: true },
    reports: { view: true, export: true },
    users: { invite: true, manage: true },
    settings: { edit: true },
  },
  manager: {
    animals: { create: true, read: true, update: true, delete: false },
    health: { create: true, read: true, update: true, delete: false },
    reports: { view: true, export: true },
    users: { invite: false, manage: false },
    settings: { edit: false },
  },
  worker: {
    animals: { create: false, read: true, update: false, delete: false },
    health: { create: true, read: true, update: false, delete: false },
    reports: { view: true, export: false },
    users: { invite: false, manage: false },
    settings: { edit: false },
  },
};

export function hasPermission(
  role: UserRole,
  resource: keyof Permission,
  action: string
): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  const resourcePermissions = permissions[resource] as any;
  return resourcePermissions?.[action] ?? false;
}

export function canAccessRoute(role: UserRole, path: string): boolean {
  if (path.startsWith('/settings') && role !== 'owner') {
    return false;
  }
  if (path.startsWith('/reports') && role === 'worker') {
    return false;
  }
  return true;
}
