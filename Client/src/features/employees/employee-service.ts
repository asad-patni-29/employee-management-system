import { GET, DELETE, PUT } from '@/shared/utils/api-utils';
import EmployeeEndpoints from '@/endpoints/employee-endpoint';
import type { ApiResponse } from '@/types';
import type { EmployeeListResponse, EmployeeResponse, FetchEmployeesParams, GetEmployeeParams, DeleteEmployeeParams } from './employeeTypes';
import { normalizeEmployeeSortParams } from './employee-sort';

const employeeService = {
  /**
   * Fetch employees with filters and pagination
   */
  getEmployees: async (params?: FetchEmployeesParams): Promise<EmployeeListResponse> => {
    const normalizedSort = normalizeEmployeeSortParams(params?.sortBy, params?.sortOrder);
    const response = await GET<FetchEmployeesParams>({
      URL: EmployeeEndpoints.list,
      params: {
        ...(params?.search && { search: params.search }),
        ...(params?.page && { page: params.page }),
        ...(params?.limit && { limit: params.limit }),
        ...(params?.department && { department: params.department }),
        ...(params?.designation && { designation: params.designation }),
        ...(params?.role && { role: params.role }),
        ...(params?.status && { status: params.status }),
        ...(normalizedSort.sortBy && { sortBy: normalizedSort.sortBy }),
        ...(normalizedSort.sortOrder && { sortOrder: normalizedSort.sortOrder }),
      } as Record<string, unknown>,
    });
    
    return response.data as EmployeeListResponse;
  },

  /**
   * Get single employee by ID
   */
  getEmployeeById: async ({ id }: GetEmployeeParams): Promise<EmployeeResponse> => {
    const response = await GET<{}>({
      URL: EmployeeEndpoints.getById(id),
    });
    
    return response.data as EmployeeResponse;
  },

  /**
   * Delete employee by ID
   */
  deleteEmployee: async ({ id }: DeleteEmployeeParams): Promise<ApiResponse<null>> => {
    const response = await DELETE<{}>({
      URL: EmployeeEndpoints.delete(id),
    });
    
    return response.data as ApiResponse<null>;
  },

  updateEmployee: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
    const response = await PUT<{}>({
      URL: EmployeeEndpoints.update(id),
      body: data,
    });

    return response.data as ApiResponse<null>;
  },
};

export default employeeService;
