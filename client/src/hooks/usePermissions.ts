import { useAuthStore } from '../store/authStore';
import { UserRole } from '../types';

const ROLE_HIERARCHY: Record<UserRole, number> = {
  viewer: 0,
  editor: 1,
  admin: 2,
  owner: 3,
};

export function usePermissions() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? 'viewer';

  function can(minRole: UserRole): boolean {
    return ROLE_HIERARCHY[role] >= ROLE_HIERARCHY[minRole];
  }

  return {
    role,
    can,
    canEdit: can('editor'),
    canAdmin: can('admin'),
    isOwner: role === 'owner',
  };
}
