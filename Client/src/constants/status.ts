import type { Status } from '@/types';

/**
 * Employee Status Constants
 * These match the backend EmployeeStatus enum
 */
export const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const;

// Re-export the Status type for convenience
export type { Status };

/**
 * Status display names for UI
 */
export const STATUS_LABELS: Record<Status, string> = {
  [STATUS.ACTIVE]: 'Active',
  [STATUS.INACTIVE]: 'Inactive',
};

/**
 * Status badge colors for UI
 */
export const STATUS_COLORS: Record<Status, { bg: string; text: string; border: string }> = {
  [STATUS.ACTIVE]: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-300',
  },
  [STATUS.INACTIVE]: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-300',
  },
};
