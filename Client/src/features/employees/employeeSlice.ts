import { createSlice } from '@reduxjs/toolkit';
import { SliceNames } from '@/constants/redux-constant';
import { fetchEmployeesThunk, getEmployeeByIdThunk, deleteEmployeeThunk, updateEmployeeStatusThunk } from './employee-async-thunk';
import type { EmployeeState } from './employeeTypes';

const initialState: EmployeeState = {
  employees: [],
  currentEmployee: null,
  pagination: null,
  loading: false,
  error: null,
  deleteLoading: false,
};

const employeeSlice = createSlice({
  name: SliceNames.EMPLOYEES,
  initialState,
  reducers: {
    clearEmployeeError: (state) => {
      state.error = null;
    },
    clearCurrentEmployee: (state) => {
      state.currentEmployee = null;
    },
    clearEmployees: (state) => {
      state.employees = [];
      state.pagination = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch employees
    builder
      .addCase(fetchEmployeesThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeesThunk.fulfilled, (state, action) => {
        console.log(action.payload, "action");
        
        state.loading = false;
        state.employees = action.payload.employees;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchEmployeesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get employee by ID
    builder
      .addCase(getEmployeeByIdThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEmployeeByIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.currentEmployee = action.payload;
        state.error = null;
      })
      .addCase(getEmployeeByIdThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete employee
    builder
      .addCase(deleteEmployeeThunk.pending, (state) => {
        state.deleteLoading = true;
        state.error = null;
      })
      .addCase(deleteEmployeeThunk.fulfilled, (state, action) => {
        state.deleteLoading = false;
        // Remove deleted employee from the list
        state.employees = state.employees.filter(emp => emp._id !== action.payload);
        state.error = null;
      })
      .addCase(deleteEmployeeThunk.rejected, (state, action) => {
        state.deleteLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updateEmployeeStatusThunk.fulfilled, (state, action) => {
        const { id, status } = action.payload;
        state.employees = state.employees.map((employee) =>
          employee._id === id ? { ...employee, status } : employee
        );
        if (state.currentEmployee && state.currentEmployee._id === id) {
          state.currentEmployee = { ...state.currentEmployee, status };
        }
        state.error = null;
      })
      .addCase(updateEmployeeStatusThunk.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearEmployeeError, clearCurrentEmployee, clearEmployees } = employeeSlice.actions;

export default employeeSlice.reducer;
