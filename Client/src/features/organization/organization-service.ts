import { GET, PATCH } from '@/shared/utils/api-utils';
import OrganizationEndpoints from '@/endpoints/organization-endpoint';
import type { OrganizationTreeResponse, ReporteesResponse, UpdateManagerRequest, UpdateManagerResponse } from './organizationTypes';

const organizationService = {
  /**
   * Fetch organization tree
   */
  getOrganizationTree: async (): Promise<OrganizationTreeResponse> => {
    const response = await GET<{}>({
      URL: OrganizationEndpoints.tree,
    });

    return response.data.data as OrganizationTreeResponse;
  },

  /**
   * Get employee's direct reportees
   */
  getReportees: async (employeeId: string): Promise<ReporteesResponse> => {
    const response = await GET<{}>({
      URL: OrganizationEndpoints.reportees(employeeId),
    });
    
    return response.data as ReporteesResponse;
  },

  /**
   * Update employee's reporting manager
   */
  updateReportingManager: async (
    employeeId: string,
    managerId: string | null
  ): Promise<UpdateManagerResponse> => {
    const response = await PATCH<UpdateManagerRequest>({
      URL: OrganizationEndpoints.updateManager(employeeId),
      body: { managerId },
    });
    
    return response.data as UpdateManagerResponse;
  },
};

export default organizationService;
