// ==================== ROLE TYPES ====================
export type Role = "super_admin" | "hr_manager" | "employee";

// ==================== STATUS TYPES ====================
export type Status = "active" | "inactive";

// ==================== EMPLOYEE TYPE ====================
export interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
  name?: string; // Some endpoints may return full name as single field
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | "Other";
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  department?: string;
  designation?: string;
  employeeId: string;
  joiningDate?: string;
  salary?: number;
  role: Role;
  status: Status;
  reportingManager?: string | Employee; // Can be ID or populated Employee
  profileImage?: {
    url?: string;
    publicId?: string;
  };
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
  };
  createdAt: string;
  updatedAt: string;
}

// ==================== PAGINATION TYPES ====================
export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  totalRecords?: number;
  itemsPerPage?: number;
  limit?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

// ==================== API RESPONSE TYPES ====================
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: Array<{
    field?: string;
    message: string;
  }>;
}

// ==================== AUTH TYPES ====================
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  status: Status;
  employeeId: string;
  profileImage?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    accessToken?: string;
  };
}

// ==================== QUERY PARAMS TYPES ====================
export interface EmployeeQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  department?: string;
  designation?: string;
  role?: Role;
  status?: Status;
  sortBy?: "name" | "firstName" | "lastName" | "email" | "joiningDate" | "createdAt";
  sortOrder?: "asc" | "desc";
}

// ==================== FORM TYPES ====================
export interface EmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | "Other";
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  department?: string;
  designation?: string;
  employeeId: string;
  dateOfJoining?: string;
  salary?: number;
  role: Role;
  status: Status;
  reportingManager?: string;
  password?: string;
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
  };
}

// ==================== DASHBOARD TYPES ====================
export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  departmentCount: number;
  recentJoinings: Employee[];
  departmentDistribution: Array<{
    department: string;
    count: number;
  }>;
  roleDistribution: Array<{
    role: Role;
    count: number;
  }>;
}

// ==================== ORGANIZATION TYPES ====================
export interface Department {
  _id: string;
  name: string;
  description?: string;
  employeeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Designation {
  _id: string;
  name: string;
  description?: string;
  employeeCount: number;
  createdAt: string;
  updatedAt: string;
}

// ==================== FILTER/SELECT OPTIONS ====================
export interface SelectOption {
  value: string;
  label: string;
}

// ==================== TABLE TYPES ====================
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
}
