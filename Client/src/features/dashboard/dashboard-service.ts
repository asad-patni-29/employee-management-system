import { GET } from '@/shared/utils/api-utils';
import DashboardEndpoints from '@/endpoints/dashboard-endpoint';
import type { DashboardStatsResponse } from './dashboardTypes';

const dashboardService = {
  /**
   * Fetch dashboard statistics
   */
  getStats: async (): Promise<DashboardStatsResponse> => {
    const response = await GET<{}>({
      URL: DashboardEndpoints.stats,
    });
    
    return response.data as DashboardStatsResponse;
  },
};

export default dashboardService;
