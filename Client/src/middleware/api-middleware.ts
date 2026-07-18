import axios, { AxiosError } from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import type { Middleware } from "redux";
import type { RootState } from "@/app/store";
import AuthEndpoints from "@/endpoints/auth-endpoint";
import { errorToast } from "@/shared/services/toast-service";

const backendBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

let isRefreshing = false;
let failedRequests: Array<(token: string) => void> = [];
let interceptorsAttached = false;

const axiosInstance = axios.create({
  baseURL: backendBaseUrl,
  withCredentials: true, // Enable sending cookies with requests
});

export const apiMiddleware: Middleware =
  (storeApi) => (next) => (action) => {
    const { getState, dispatch } = storeApi;

    if (!interceptorsAttached) {
      /**
       * REQUEST INTERCEPTOR
       */
      axiosInstance.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
          const state = getState() as RootState;
          const token = state.auth.accessToken;
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
          return config;
        },
        (error: AxiosError) => Promise.reject(error)
      );

      /**
       * RESPONSE INTERCEPTOR
       */
      axiosInstance.interceptors.response.use(
        (response: AxiosResponse) => response,
        async (error: AxiosError<{ message?: string }>) => {
          const originalRequest = error.config as InternalAxiosRequestConfig & {
            _retry?: boolean;
          };

          // Handle 403 errors for inactive users
          if (error.response?.status === 403) {
            const errorMessage = error.response?.data?.message || '';

            // Check if it's an inactive user error
            if (
              errorMessage.toLowerCase().includes('inactive') ||
              errorMessage.toLowerCase().includes('deactivated')
            ) {
              const inactiveMessage =
                'Your account has been deactivated. Please contact administrator.';

              errorToast(inactiveMessage);

              // Logout user without forcing a page reload
              dispatch({
                type: "auth/logOutAction",
              });
              dispatch({
                type: "auth/setAuthError",
                payload: inactiveMessage,
              });

              return Promise.reject(error);
            }
          }

          // Handle 401 errors for token refresh
          if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            originalRequest.url !== AuthEndpoints.signIn
          ) {
            if (isRefreshing) {
              return new Promise((resolve) => {
                failedRequests.push((token: string) => {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                  resolve(axiosInstance(originalRequest));
                });
              });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
              const state = getState() as RootState;
              const refreshToken = state.auth.refreshToken;
              const response = await axios.post(
                `${backendBaseUrl}${AuthEndpoints.refreshToken}`,
                { refreshToken }
              );

              const newAccessToken = response.data.accessToken;

              /**
               * Update token in redux store
               */
              dispatch({
                type: "auth/setAccessToken",
                payload: newAccessToken,
              });

              /**
               * Retry queued requests
               */
              failedRequests.forEach((cb) => cb(newAccessToken));
              failedRequests = [];
              isRefreshing = false;

              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
              return axiosInstance(originalRequest);
            } catch (refreshError) {
              isRefreshing = false;
              failedRequests = [];
              dispatch({
                type: "auth/logout",
              });
              return Promise.reject(refreshError);
            }
          }

          // Format error and show toast
          const errorMessage =
            error.response?.data?.message || error.message || 'An error occurred';

          // Show error toast for all errors (except inactive user - already shown above)
          if (
            error.response?.status !== 403 ||
            !(
              errorMessage.toLowerCase().includes('inactive') ||
              errorMessage.toLowerCase().includes('deactivated')
            )
          ) {
            errorToast(errorMessage);
          }

          const formattedError = {
            message: errorMessage,
            status: error.response?.status,
            data: error.response?.data,
          };

          return Promise.reject(formattedError);
        }
      );

      interceptorsAttached = true;
    }

    return next(action);
  };

export default apiMiddleware;
export { axiosInstance };
