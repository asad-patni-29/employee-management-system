import { createAsyncThunk } from '@reduxjs/toolkit';
import employeeService from './employee-service';
import type { FetchEmployeesParams, GetEmployeeParams, DeleteEmployeeParams, EmployeeListResponse } from './employeeTypes';
import type { Status } from '@/types';

/**
 * Fetch employees with filters and pagination
 */
export const fetchEmployeesThunk = createAsyncThunk(
  'employees/fetchEmployees',
  async (params: FetchEmployeesParams = {}, { rejectWithValue }) => {
    try {
      const response: EmployeeListResponse = await employeeService.getEmployees(params);
      console.log(response, 'response');
      
      return {
        employees: response.data.data,
        pagination: response.data.pagination,
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch employees');
    }
  }
);

/**
 * Get single employee by ID
 */
export const getEmployeeByIdThunk = createAsyncThunk(
  'employees/getEmployeeById',
  async (params: GetEmployeeParams, { rejectWithValue }) => {
    try {
      const response = await employeeService.getEmployeeById(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch employee');
    }
  }
);

/**
 * Delete employee by ID
 */
export const deleteEmployeeThunk = createAsyncThunk(
  'employees/deleteEmployee',
  async (params: DeleteEmployeeParams, { rejectWithValue }) => {
    try {
      await employeeService.deleteEmployee(params);
      return params.id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete employee');
    }
  }
);

export const updateEmployeeStatusThunk = createAsyncThunk(
  'employees/updateEmployeeStatus',
  async (
    params: { id: string; status: Status },
    { rejectWithValue }
  ) => {
    try {
      await employeeService.updateEmployee({ id: params.id, data: { status: params.status } });
      return params;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update employee status');
    }
  }
);
