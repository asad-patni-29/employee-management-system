import { createAsyncThunk } from '@reduxjs/toolkit';
import dashboardService from './dashboard-service';

/**
 * Fetch dashboard stats async thunk
 */
export const fetchDashboardStatsThunk = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await dashboardService.getStats();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch dashboard statistics');
    }
  }
);
