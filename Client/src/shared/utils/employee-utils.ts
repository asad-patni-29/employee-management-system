import type { SelectOption } from '@/components/common';

export interface ManagerLike {
  _id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface ManagerOption extends SelectOption {
  email?: string;
}

export const splitEmployeeName = (name?: string) => {
  const nameParts = name?.trim().split(/\s+/).filter(Boolean) || [];

  return {
    firstName: nameParts[0] || '',
    lastName: nameParts.slice(1).join(' '),
  };
};

export const getEmployeeDisplayName = (employee: ManagerLike) => {
  return employee.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || employee.email || 'Assigned manager';
};

export const createManagerOption = (manager: ManagerLike): ManagerOption => ({
  value: manager._id,
  label: getEmployeeDisplayName(manager),
  email: manager.email,
});
