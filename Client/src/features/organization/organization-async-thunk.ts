import { createAsyncThunk } from '@reduxjs/toolkit';
import organizationService from './organization-service';

/**
 * Fetch organization tree
 */
export const fetchOrganizationTreeThunk = createAsyncThunk(
  'organization/fetchTree',
  async (_, { rejectWithValue }) => {
    try {
      const response = await organizationService.getOrganizationTree();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch organization tree');
    }
  }
);

/**
 * Fetch employee's direct reportees
 */
export const fetchReporteesThunk = createAsyncThunk(
  'organization/fetchReportees',
  async (employeeId: string, { rejectWithValue }) => {
    try {
      const response = await organizationService.getReportees(employeeId);
      return response.data.reportees || [];
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch reportees');
    }
  }
);

/**
 * Update employee's reporting manager
 */
export const updateReportingManagerThunk = createAsyncThunk(
  'organization/updateManager',
  async (
    { employeeId, managerId }: { employeeId: string; managerId: string | null },
    { rejectWithValue }
  ) => {
    try {
      const response = await organizationService.updateReportingManager(employeeId, managerId);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message || 'Failed to update reporting manager');
    }
  }
);
