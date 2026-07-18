import { ROLES, ROLE_LABELS } from '@/constants/roles';

const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case ROLES.SUPER_ADMIN:
      return 'bg-purple-100 text-purple-700 border-purple-200';
    case ROLES.HR_MANAGER:
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case ROLES.EMPLOYEE:
      return 'bg-green-100 text-green-700 border-green-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

const getRoleDisplayName = (role: string) => {
  return ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role;
};

export { getRoleBadgeColor, getRoleDisplayName };
