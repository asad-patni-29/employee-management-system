const departmentLabels: Record<string, string> = {
  engineering: 'Engineering',
  hr: 'Human Resources',
  sales: 'Sales',
  marketing: 'Marketing',
  finance: 'Finance',
  operations: 'Operations',
};

export const formatDisplayName = (value?: string | null, fallback = 'N/A') => {
  if (!value) {
    return fallback;
  }

  return value
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export const formatDepartmentName = (department?: string | null, fallback = 'N/A') => {
  if (!department) {
    return fallback;
  }

  return departmentLabels[department.toLowerCase()] || formatDisplayName(department, fallback);
};

export const formatEmployeeName = (
  employee?: { firstName?: string; lastName?: string; name?: string } | null,
  fallback = 'N/A'
) => {
  if (!employee) {
    return fallback;
  }

  const splitName = [employee.firstName, employee.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();

  return splitName || employee.name?.trim() || fallback;
};
