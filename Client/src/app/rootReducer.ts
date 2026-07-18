import { combineReducers } from '@reduxjs/toolkit';
import { SliceNames } from '@/constants/redux-constant';
import authReducer from '@/features/auth/authSlice';
import dashboardReducer from '@/features/dashboard/dashboardSlice';
import employeeReducer from '@/features/employees/employeeSlice';
import organizationReducer from '@/features/organization/organizationSlice';

const rootReducer = combineReducers({
  [SliceNames.AUTH]: authReducer,
  [SliceNames.DASHBOARD]: dashboardReducer,
  [SliceNames.EMPLOYEES]: employeeReducer,
  [SliceNames.ORGANIZATION]: organizationReducer,
  // Add other reducers here as needed
  // [SliceNames.DEPARTMENT]: departmentReducer,
});

export default rootReducer;
