import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { globalShowError } from './error-handler';
import { ApiResponse, ErrorResponse, ApiError } from './api-types';

const getBaseUrl = () => {
  // If we're on Android emulator, use 10.0.2.2 to access the host's localhost
  // If we're on Expo, Constants.expoConfig.hostUri gives us the local IP of the development machine
  const debuggerHost = Constants.expoConfig?.hostUri;
  const localhost = debuggerHost?.split(':')[0];

  if (Platform.OS === 'android') {
    // If we can determine the host IP from Expo, use it.
    // Fallback to 10.0.2.2 which is the standard Android emulator shortcut for host's localhost.
    return `http://${localhost || '10.0.2.2'}:8787/api`;
  }
  
  // For iOS/Web, localhost works fine if the server is on the same machine
  return `http://${localhost || 'localhost'}:8787/api`;
};

const BASE_URL = getBaseUrl();
const TOKEN_KEY = 'auth_token';

let accessToken: string | null = null;
let onLogout: (() => void) | null = null;

export const setOnLogout = (callback: () => void) => {
  onLogout = callback;
};

export const getOnLogout = () => onLogout;

// Initialize token from SecureStore if possible
export const initializeAuthToken = async () => {
  try {
    accessToken = await SecureStore.getItemAsync(TOKEN_KEY);
    return accessToken;
  } catch (error) {
    console.error('Failed to load auth token', error);
    return null;
  }
};

export const setAuthToken = async (token: string | null) => {
  accessToken = token;
  if (token) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } else {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
};

export { ApiResponse, ErrorResponse, ApiError };

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${endpoint}`;
  const method = options.method || 'GET';
  
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  
  // Add Time-Zone header
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (timeZone) {
    headers.set('Time-Zone', timeZone);
  }
  
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  console.log(`[API Request] ${method} ${url}`);
  options.headers = headers;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });
    console.log(`[API Response] ${method} ${url} | Status: ${response.status}`);
    const text = await response.text();
    let result: any;
    if (text.trim() !== '') {
      try {
        result = JSON.parse(text);
      } catch (e) {
        console.warn(`[API Parse Error] Failed to parse response as JSON: ${text}`);
        throw new ApiError({
          code: 'PARSE_ERROR',
          message: 'The server returned an invalid response',
          timestamp: new Date().toISOString(),
        }, response.status);
      }
    }

    if (!response.ok) {
      const errorResponse = result as ErrorResponse || {
        code: 'HTTP_ERROR',
        message: response.statusText || 'An error occurred during the request',
        timestamp: new Date().toISOString()
      };
      const apiError = new ApiError(errorResponse, response.status);

      // Only manage 401 (Authentication) errors globally in api.ts
      if (response.status === 401) {
        console.warn(`[API Unauthorized] 401 response received. Triggering logout...`);
        if (onLogout) {
          onLogout();
        }
        throw apiError;
      }
      
      console.warn(`[API Error] ${method} ${url} | Status: ${response.status} | Code: ${errorResponse.code} | Message: ${errorResponse.message}`);
      if (errorResponse.errors) {
        console.warn(`[API Validation Errors]`, errorResponse.errors);
      }
      throw apiError;
    }

    console.log(`[API Success] ${method} ${url} | Status: ${response.status}`);
    return result as ApiResponse<T>;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.warn(`[API Network/Unknown Error] ${method} ${url} | Error:`, error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    
    throw new ApiError({
      code: 'UNKNOWN_ERROR',
      message,
      timestamp: new Date().toISOString(),
    }, (error as any)?.status);
  }
}

export const api = {
  getOnLogout: () => onLogout,
  get: <T>(endpoint: string, options?: RequestInit) => 
    request<T>(endpoint, { ...options, method: 'GET' }),
  
  post: <T>(endpoint: string, body: any, options?: RequestInit) => 
    request<T>(endpoint, { ...options, method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  
  put: <T>(endpoint: string, body: any, options?: RequestInit) => 
    request<T>(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) }),
  
  patch: <T>(endpoint: string, body: any, options?: RequestInit) => 
    request<T>(endpoint, { ...options, method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  
  delete: <T>(endpoint: string, body?: any, options?: RequestInit) => 
    request<T>(endpoint, { ...options, method: 'DELETE', body: body ? JSON.stringify(body) : undefined }),
};
