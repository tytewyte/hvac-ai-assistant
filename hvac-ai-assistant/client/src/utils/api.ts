import { supabase } from '../lib/supabase';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface ApiResponse<T> {
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: any;
  };
  status: number;
}

/**
 * Make an authenticated API request
 */
export async function apiRequest<T = any>(
  endpoint: string,
  method: RequestMethod = 'GET',
  body?: any,
  headers: Record<string, string> = {}
): Promise<ApiResponse<T>> {
  try {
    // Get the current session
    const { data: { session } } = await supabase.auth.getSession();
    
    // Prepare headers
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add auth token if available
    if (session?.access_token) {
      defaultHeaders['Authorization'] = `Bearer ${session.access_token}`;
    }

    // Make the request
    const response = await fetch(`${process.env.REACT_APP_API_URL}${endpoint}`, {
      method,
      headers: {
        ...defaultHeaders,
        ...headers,
      },
      credentials: 'include',
      body: body ? JSON.stringify(body) : undefined,
    });

    // Parse response
    const responseData = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        error: {
          message: responseData.message || response.statusText || 'An error occurred',
          code: responseData.code,
          details: responseData.details,
        },
        status: response.status,
      };
    }

    return {
      data: responseData,
      status: response.status,
    };
  } catch (error) {
    console.error('API request failed:', error);
    return {
      error: {
        message: error instanceof Error ? error.message : 'Network error',
      },
      status: 500,
    };
  }
}

/**
 * GET request helper
 */
export async function get<T = any>(
  endpoint: string,
  headers: Record<string, string> = {}
): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, 'GET', undefined, headers);
}

/**
 * POST request helper
 */
export async function post<T = any>(
  endpoint: string,
  body?: any,
  headers: Record<string, string> = {}
): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, 'POST', body, headers);
}

/**
 * PUT request helper
 */
export async function put<T = any>(
  endpoint: string,
  body?: any,
  headers: Record<string, string> = {}
): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, 'PUT', body, headers);
}

/**
 * PATCH request helper
 */
export async function patch<T = any>(
  endpoint: string,
  body?: any,
  headers: Record<string, string> = {}
): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, 'PATCH', body, headers);
}

/**
 * DELETE request helper
 */
export async function del<T = any>(
  endpoint: string,
  headers: Record<string, string> = {}
): Promise<ApiResponse<T>> {
  return apiRequest<T>(endpoint, 'DELETE', undefined, headers);
}

/**
 * Handle API errors consistently
 */
export function handleApiError(error: any, defaultMessage = 'An error occurred') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  return error?.message || defaultMessage;
}

/**
 * Format API error messages for display
 */
export function formatErrorMessage(error: any): string {
  if (!error) return 'An unknown error occurred';
  
  if (typeof error === 'string') return error;
  
  if (error.message) {
    if (error.details) {
      return `${error.message}: ${JSON.stringify(error.details)}`;
    }
    return error.message;
  }
  
  return 'An unexpected error occurred';
}
