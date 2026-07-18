import type { ApiResponse, Employee, Role, Status } from '@/types';

// ==================== ORGANIZATION TREE ====================
export interface OrgTreeNode {
  _id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  employeeId?: string;
  email: string;
  designation?: string;
  department?: string;
  profileImage?: string;
  role: Role;
  status?: Status;
  reportingManager?: string;
  children: OrgTreeNode[];
}

export interface OrganizationTreeStats {
  totalEmployees: number;
  rootNodes: number;
  departments: number;
}

export interface OrganizationTreeResponse {
  tree: OrgTreeNode[];
  stats: OrganizationTreeStats;
}

// ==================== DIRECT REPORTEES ====================
export interface ReporteesApiResponse {
  manager: {
    id: string;
    name: string;
    employeeId: string;
    designation?: string;
  };
  reportees: Employee[];
  count: number;
}

export interface ReporteesResponse extends ApiResponse<ReporteesApiResponse> {
  data: ReporteesApiResponse;
}

// ==================== UPDATE MANAGER ====================
export interface UpdateManagerRequest {
  managerId: string | null;
}

export interface UpdateManagerResponse extends ApiResponse<Employee> {
  data: Employee;
}

// ==================== ORGANIZATION STATE ====================
export interface OrganizationState {
  tree: OrgTreeNode[];
  stats: OrganizationTreeStats | null;
  reportees: Employee[];
  loading: boolean;
  error: string | null;
  updateManagerLoading: boolean;
}
