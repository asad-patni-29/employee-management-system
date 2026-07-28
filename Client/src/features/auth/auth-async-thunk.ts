import { createAsyncThunk } from '@reduxjs/toolkit';
import authService from './auth-service';
import { successToast, ToastPosition } from '@/shared/services/toast-service';
import type { LoginCredentials, SignUpData, ChangePasswordRequest } from './authTypes';

/**
 * Login async thunk
 */
export const loginThunk = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await authService.signIn(credentials);
      successToast('Login successful!', ToastPosition.TOP_RIGHT);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Login failed');
    }
  }
);

/**
 * Fetch current user (fetchMe) - for session rehydration
 */
export const fetchMeThunk = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.fetchMe();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch user');
    }
  }
);

/**
 * Sign up async thunk
 */
export const signUpThunk = createAsyncThunk(
  'auth/signUp',
  async (data: SignUpData, { rejectWithValue }) => {
    try {
      const response = await authService.signUp(data);
      successToast('Account created successfully!');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Sign up failed');
    }
  }
);

/**
 * Logout async thunk
 */
export const logoutThunk = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      successToast('Logged out successfully', ToastPosition.TOP_RIGHT);
      return;
    } catch (error: any) {
      // Even if API call fails, we should logout locally
      return rejectWithValue(error.message || 'Logout failed');
    }
  }
);

/**
 * Forgot password async thunk
 */
export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async (email: string, { rejectWithValue }) => {
    try {
      const response = await authService.forgotPassword(email);
      successToast('Password reset link sent to your email');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to send reset link');
    }
  }
);

/**
 * Reset password async thunk
 */
export const resetPasswordThunk = createAsyncThunk(
  'auth/resetPassword',
  async (
    { token, newPassword }: { token: string; newPassword: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authService.resetPassword(token, newPassword);
      successToast('Password reset successfully');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to reset password');
    }
  }
);

/**
 * Change password async thunk
 */
export const changePasswordThunk = createAsyncThunk(
  'auth/changePassword',
  async (data: ChangePasswordRequest, { rejectWithValue }) => {
    try {
      const response = await authService.changePassword(data);
      successToast('Password changed successfully');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to change password');
    }
  }
);
