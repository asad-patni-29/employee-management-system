import type { Employee, PaginationMeta, EmployeeQueryParams, ApiResponse } from '@/types';

// ==================== EMPLOYEE STATE ====================
export interface EmployeeState {
  employees: Employee[];
  currentEmployee: Employee | null;
  pagination: PaginationMeta | null;
  loading: boolean;
  error: string | null;
  deleteLoading: boolean;
}

// ==================== API RESPONSE TYPES ====================
export interface EmployeeListResponse {
  success: boolean;
  message: string;
  data: {
    data: Employee[];
    pagination: {
      totalRecords: number;
      totalPages: number;
      currentPage: number;
      limit: number;
    };
  };
}

export interface EmployeeResponse extends ApiResponse<Employee> {
  data: Employee;
}

// ==================== THUNK PARAMS ====================
export interface FetchEmployeesParams extends EmployeeQueryParams {}

export interface DeleteEmployeeParams {
  id: string;
}

export interface GetEmployeeParams {
  id: string;
}
