import type { Role } from '@/types';

/**
 * Employee Role Constants
 * These match the backend EmployeeRole enum
 */
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  HR_MANAGER: 'hr_manager',
  EMPLOYEE: 'employee',
} as const;

// Re-export the Role type for convenience
export type { Role };

/**
 * Role display names for UI
 */
export const ROLE_LABELS: Record<Role, string> = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.HR_MANAGER]: 'HR Manager',
  [ROLES.EMPLOYEE]: 'Employee',
};

/**
 * Helper function to check if a user has a specific role
 */
export const hasRole = (userRole: Role | undefined, allowedRoles: Role[]): boolean => {
  return userRole ? allowedRoles.includes(userRole) : false;
};

/**
 * Helper function to check if a user is admin (Super Admin or HR Manager)
 */
export const isAdmin = (userRole: Role | undefined): boolean => {
  return hasRole(userRole, [ROLES.SUPER_ADMIN, ROLES.HR_MANAGER]);
};

/**
 * Helper function to check if a user is super admin
 */
export const isSuperAdmin = (userRole: Role | undefined): boolean => {
  return userRole === ROLES.SUPER_ADMIN;
};

/**
 * Helper function to check if a user is HR manager
 */
export const isHRManager = (userRole: Role | undefined): boolean => {
  return userRole === ROLES.HR_MANAGER;
};

/**
 * Helper function to check if a user is employee
 */
export const isEmployee = (userRole: Role | undefined): boolean => {
  return userRole === ROLES.EMPLOYEE;
};
