import type { SelectOption } from '@/components/common';
import { ROLES, ROLE_LABELS } from '@/constants/roles';
import { STATUS, STATUS_LABELS } from '@/constants/status';

export const departmentOptions: SelectOption[] = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'hr', label: 'Human Resources' },
  { value: 'sales', label: 'Sales' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'finance', label: 'Finance' },
  { value: 'operations', label: 'Operations' },
];

export const designationOptions: SelectOption[] = [
  { value: 'Software Engineer', label: 'Software Engineer' },
  { value: 'Senior Software Engineer', label: 'Senior Software Engineer' },
  { value: 'Team Lead', label: 'Team Lead' },
  { value: 'Project Manager', label: 'Project Manager' },
  { value: 'HR Executive', label: 'HR Executive' },
  { value: 'HR Manager', label: 'HR Manager' },
  { value: 'Sales Executive', label: 'Sales Executive' },
  { value: 'Marketing Executive', label: 'Marketing Executive' },
  { value: 'Finance Executive', label: 'Finance Executive' },
  { value: 'Operations Manager', label: 'Operations Manager' },
];

export const statusOptions: SelectOption[] = [
  { value: STATUS.ACTIVE, label: STATUS_LABELS[STATUS.ACTIVE] },
  { value: STATUS.INACTIVE, label: STATUS_LABELS[STATUS.INACTIVE] },
];

export const roleOptions: SelectOption[] = [
  { value: ROLES.SUPER_ADMIN, label: ROLE_LABELS[ROLES.SUPER_ADMIN] },
  { value: ROLES.HR_MANAGER, label: ROLE_LABELS[ROLES.HR_MANAGER] },
  { value: ROLES.EMPLOYEE, label: ROLE_LABELS[ROLES.EMPLOYEE] },
];

export const sortOptions: SelectOption[] = [
  { value: 'joiningDate-desc', label: 'Joining Date (Newest)' },
  { value: 'joiningDate-asc', label: 'Joining Date (Oldest)' },
  { value: 'name-asc', label: 'Name (A-Z)' },
  { value: 'name-desc', label: 'Name (Z-A)' },
];
