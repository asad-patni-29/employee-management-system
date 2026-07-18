import { GET, POST, PUT } from '@/shared/utils/api-utils';
import AuthEndpoints from '@/endpoints/auth-endpoint';
import type {
  LoginCredentials,
  SignUpData,
  AuthResponse,
  RefreshTokenResponse,
  ChangePasswordRequest,
} from './authTypes';

const authService = {
  /**
   * Sign in user
   */
  signIn: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await POST<LoginCredentials>({
      URL: AuthEndpoints.signIn,
      body: credentials,
    });
    
    // Backend returns: { success, message, data: { user, token } }
    const { user, token } = response.data.data;
    
    return {
      accessToken: token || '',
      refreshToken: token || '', // Using same token for both (backend uses httpOnly cookies)
      user,
    };
  },

  /**
   * Sign up new user
   */
  signUp: async (data: SignUpData): Promise<AuthResponse> => {
    const response = await POST<SignUpData>({
      URL: AuthEndpoints.signUp,
      body: data,
    });
    
    const { user, token } = response.data.data;
    
    return {
      accessToken: token || '',
      refreshToken: token || '',
      user,
    };
  },

  /**
   * Get current user (fetchMe)
   */
  fetchMe: async () => {
    const response = await GET<{}>({
      URL: AuthEndpoints.me,
    });
    
    // Backend returns: { success, message, data: user }
    return {
      user: response.data.data,
    };
  },

  /**
   * Refresh access token
   */
  refreshToken: async (refreshToken: string) => {
    const response = await POST<{ refreshToken: string }>({
      URL: AuthEndpoints.refreshToken,
      body: { refreshToken },
    });
    return response.data as RefreshTokenResponse;
  },

  /**
   * Logout user
   */
  logout: async () => {
    const response = await POST({
      URL: AuthEndpoints.logout,
      body: {},
    });
    return response.data;
  },

  /**
   * Forgot password
   */
  forgotPassword: async (email: string) => {
    const response = await POST<{ email: string }>({
      URL: AuthEndpoints.forgotPassword,
      body: { email },
    });
    return response.data;
  },

  /**
   * Reset password
   */
  resetPassword: async (token: string, newPassword: string) => {
    const response = await POST<{ token: string; newPassword: string }>({
      URL: AuthEndpoints.resetPassword,
      body: { token, newPassword },
    });
    return response.data;
  },

  /**
   * Change password
   */
  changePassword: async (data: ChangePasswordRequest) => {
    const response = await PUT<ChangePasswordRequest>({
      URL: AuthEndpoints.updatePassword,
      body: data,
    });
    return response.data;
  },
};

export default authService;
