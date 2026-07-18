// User interface
interface User {
  id: string;
  _id?: string;
  email: string;
  name: string;
  role: string;
  employeeId: string;
  phone?: string;
  department?: string;
  designation?: string;
  salary?: number;
  joiningDate?: string;
  status: string;
  reportingManager?: string | any;
  profileImage?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Auth state interface
interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// Login credentials
interface LoginCredentials {
  email: string;
  password: string;
}

// Sign up data
interface SignUpData {
  name: string;
  email: string;
  password: string;
  role?: string;
}

// Auth response from API (backend structure)
interface AuthApiResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token?: string;
  };
}

// Auth response for thunks (processed data)
interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// Refresh token response
interface RefreshTokenResponse {
  accessToken: string;
}

// Forgot password request
interface ForgotPasswordRequest {
  email: string;
}

// Reset password request
interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

// Change password request
interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

// FetchMe response from backend
interface FetchMeApiResponse {
  success: boolean;
  message: string;
  data: User;
}

export type {
  User,
  AuthState,
  LoginCredentials,
  SignUpData,
  AuthApiResponse,
  AuthResponse,
  RefreshTokenResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  FetchMeApiResponse,
};
