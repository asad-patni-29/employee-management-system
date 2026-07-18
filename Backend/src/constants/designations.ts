export const DESIGNATIONS = [
  'Software Engineer',
  'Senior Software Engineer',
  'Team Lead',
  'Project Manager',
  'HR Executive',
  'HR Manager',
  'Sales Executive',
  'Marketing Executive',
  'Finance Executive',
  'Operations Manager',
] as const;

export type Designation = (typeof DESIGNATIONS)[number];

export const designationOptions = DESIGNATIONS.map((designation) => ({
  value: designation,
  label: designation,
}));
