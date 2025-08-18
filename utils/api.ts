/**
 * API Utility Service for China Wholesale Website
 * 
 * This file handles all API communications with the backend services.
 * All endpoints and configuration are managed in apiConfig.ts for easy maintenance.
 * 
 * @author China Wholesale Dev Team
 * @version 1.0.0
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';
import { 
  API_CONFIG, 
  API_ENDPOINTS, 
  FALLBACK_VALUES, 
  ERROR_CONFIG,
  CACHE_CONFIG,
  type ApiResponse,
  type StatisticsResponse,
  type ClientData,
  type ClientsResponse,
  type HealthResponse 
} from './apiConfig';
import { API_FEATURES } from './apiOverrides';

/**
 * API Client Configuration
 * Creates an axios instance with default headers and interceptors
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

// Simple in-memory cache for API responses
const cache = new Map<string, { data: any; timestamp: number; duration: number }>();

/**
 * Cache Helper Functions
 */
const setCache = (key: string, data: any, duration: number = CACHE_CONFIG.DURATIONS.STATISTICS) => {
  cache.set(key, {
    data,
    timestamp: Date.now(),
    duration,
  });
};

const getCache = (key: string): any | null => {
  const cached = cache.get(key);
  if (!cached) return null;
  
  const now = Date.now();
  if (now - cached.timestamp > cached.duration) {
    cache.delete(key);
    return null;
  }
  
  return cached.data;
};

const clearCache = (key?: string) => {
  if (key) {
    cache.delete(key);
  } else {
    cache.clear();
  }
};

/**
 * Request Interceptor
 * Adds authentication token and request logging
 */
apiClient.interceptors.request.use(
  (config) => {
    // Add authentication token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (process.env.NODE_ENV === 'development') {
      console.log('🚀 API Request:', config.method?.toUpperCase(), config.url);
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles global error responses and success logging
 * Respects feature flags to avoid showing errors for disabled features
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log successful responses in development
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ API Response:', response.status, response.config.url);
    }
    
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error);
    
    // Check if this is a statistics-related endpoint (which might be disabled)
    const isStatisticsEndpoint = error.config?.url?.includes('/statistics') || 
                                error.config?.url?.includes('/clients') ||
                                error.config?.url?.includes('/satisfaction');
    
    // Only show error toasts if the feature is enabled or it's not a statistics endpoint
    const shouldShowError = !isStatisticsEndpoint || API_FEATURES.ENABLE_STATISTICS_API;
    
    if (shouldShowError) {
      // Handle different error types
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const message = error.response.data?.message || 'An error occurred';
        
        switch (status) {
          case 401:
            toast.error('Authentication required. Please log in.');
            // Redirect to login or clear auth state
            localStorage.removeItem('auth_token');
            break;
          case 403:
            toast.error('Access denied. You do not have permission.');
            break;
          case 404:
            toast.error('Resource not found.');
            break;
          case 500:
            toast.error('Server error. Please try again later.');
            break;
          default:
            toast.error(message);
        }
      } else if (error.request) {
        // Network error - only show if feature is enabled
        if (API_FEATURES.ENABLE_STATISTICS_API) {
          toast.error('Network error. Please check your connection.');
        } else {
          console.warn('Network error suppressed for disabled feature:', error.config?.url);
        }
      } else {
        // Other error
        toast.error('An unexpected error occurred.');
      }
    } else {
      // Log suppressed errors in development
      if (process.env.NODE_ENV === 'development') {
        console.warn('🚫 Error toast suppressed for disabled feature:', error.config?.url);
      }
    }
    
    return Promise.reject(error);
  }
);

/**
 * API Response Types (Additional types not in config)
 */
export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  version: string;
  uptime: number;
}

export interface ContactFormData {
  name: string;
  phone: string;
  email: string;
  requirement: string;
  file?: File;
}

export interface ServiceQueryFormData extends ContactFormData {
  serviceType: string;
  urgency: 'low' | 'medium' | 'high';
  budget?: string;
  quantity?: string;
}

export interface QuoteRequestData {
  productName: string;
  quantity: number;
  targetPrice?: number;
  description: string;
  urgency: 'standard' | 'urgent';
  contactInfo: {
    name: string;
    phone: string;
    email: string;
    company?: string;
  };
}

/**
 * API Service Functions
 */

/**
 * Health Check - Test API connectivity
 */
export const healthCheck = async (): Promise<HealthCheckResponse> => {
  try {
    const response = await apiClient.get<HealthCheckResponse>(API_ENDPOINTS.HEALTH);
    return response.data;
  } catch (error) {
    throw new Error('Health check failed');
  }
};

/**
 * Statistics API Functions
 */

/**
 * Get Client Satisfaction Rate
 * Falls back to 96% if API fails
 */
export const getClientSatisfaction = async (): Promise<number> => {
  // Skip API calls if disabled by feature flag
  if (!API_FEATURES.ENABLE_STATISTICS_API) {
    console.log('📊 Client satisfaction API disabled - using fallback (96%)');
    return FALLBACK_VALUES.CLIENT_SATISFACTION;
  }

  try {
    // Check cache first
    const cached = getCache(CACHE_CONFIG.KEYS.CLIENT_SATISFACTION);
    if (cached !== null) {
      return cached;
    }

    const response = await apiClient.get<ApiResponse<{ satisfaction: number }>>(
      API_ENDPOINTS.STATS.CLIENT_SATISFACTION
    );

    if (response.data.success && response.data.data.satisfaction) {
      const satisfaction = response.data.data.satisfaction;
      // Cache the result
      setCache(CACHE_CONFIG.KEYS.CLIENT_SATISFACTION, satisfaction, CACHE_CONFIG.DURATIONS.STATISTICS);
      return satisfaction;
    }

    // Fallback to default value
    return FALLBACK_VALUES.CLIENT_SATISFACTION;
  } catch (error) {
    console.warn('Failed to fetch client satisfaction, using fallback:', error);
    return FALLBACK_VALUES.CLIENT_SATISFACTION;
  }
};

/**
 * Get All Statistics
 * Returns all stats with fallbacks for any that fail
 */
export const getAllStatistics = async (): Promise<StatisticsResponse> => {
  // Skip API calls if disabled by feature flag
  if (!API_FEATURES.ENABLE_STATISTICS_API) {
    console.log('📊 Statistics API disabled - using fallback values');
    return {
      clientSatisfaction: FALLBACK_VALUES.CLIENT_SATISFACTION,
      totalClients: FALLBACK_VALUES.TOTAL_CLIENTS,
      ordersDelivered: FALLBACK_VALUES.ORDERS_DELIVERED,
      averageDelivery: FALLBACK_VALUES.AVERAGE_DELIVERY,
      verifiedSuppliers: FALLBACK_VALUES.VERIFIED_SUPPLIERS,
      qualityGuarantee: FALLBACK_VALUES.QUALITY_GUARANTEE,
    };
  }

  try {
    // Check cache first
    const cached = getCache(CACHE_CONFIG.KEYS.STATISTICS);
    if (cached !== null) {
      return cached;
    }

    const response = await apiClient.get<ApiResponse<StatisticsResponse>>(
      API_ENDPOINTS.STATS.ALL_STATS
    );

    if (response.data.success && response.data.data) {
      const stats = response.data.data;
      // Cache the result
      setCache(CACHE_CONFIG.KEYS.STATISTICS, stats, CACHE_CONFIG.DURATIONS.STATISTICS);
      return stats;
    }

    // Fallback to default values
    return {
      clientSatisfaction: FALLBACK_VALUES.CLIENT_SATISFACTION,
      totalClients: FALLBACK_VALUES.TOTAL_CLIENTS,
      ordersDelivered: FALLBACK_VALUES.ORDERS_DELIVERED,
      averageDelivery: FALLBACK_VALUES.AVERAGE_DELIVERY,
      verifiedSuppliers: FALLBACK_VALUES.VERIFIED_SUPPLIERS,
      qualityGuarantee: FALLBACK_VALUES.QUALITY_GUARANTEE,
    };
  } catch (error) {
    console.warn('Failed to fetch statistics, using fallbacks:', error);
    // Return fallback values
    return {
      clientSatisfaction: FALLBACK_VALUES.CLIENT_SATISFACTION,
      totalClients: FALLBACK_VALUES.TOTAL_CLIENTS,
      ordersDelivered: FALLBACK_VALUES.ORDERS_DELIVERED,
      averageDelivery: FALLBACK_VALUES.AVERAGE_DELIVERY,
      verifiedSuppliers: FALLBACK_VALUES.VERIFIED_SUPPLIERS,
      qualityGuarantee: FALLBACK_VALUES.QUALITY_GUARANTEE,
    };
  }
};

/**
 * Get Individual Statistics with Fallbacks
 */
export const getTotalClients = async (): Promise<number> => {
  try {
    const response = await apiClient.get<ApiResponse<{ total: number }>>(
      API_ENDPOINTS.STATS.TOTAL_CLIENTS
    );
    return response.data.success ? response.data.data.total : FALLBACK_VALUES.TOTAL_CLIENTS;
  } catch (error) {
    return FALLBACK_VALUES.TOTAL_CLIENTS;
  }
};

export const getOrdersDelivered = async (): Promise<number> => {
  try {
    const response = await apiClient.get<ApiResponse<{ total: number }>>(
      API_ENDPOINTS.STATS.ORDERS_DELIVERED
    );
    return response.data.success ? response.data.data.total : FALLBACK_VALUES.ORDERS_DELIVERED;
  } catch (error) {
    return FALLBACK_VALUES.ORDERS_DELIVERED;
  }
};

export const getAverageDelivery = async (): Promise<number> => {
  try {
    const response = await apiClient.get<ApiResponse<{ days: number }>>(
      API_ENDPOINTS.STATS.AVERAGE_DELIVERY
    );
    return response.data.success ? response.data.data.days : FALLBACK_VALUES.AVERAGE_DELIVERY;
  } catch (error) {
    return FALLBACK_VALUES.AVERAGE_DELIVERY;
  }
};

export const getVerifiedSuppliers = async (): Promise<number> => {
  try {
    const response = await apiClient.get<ApiResponse<{ total: number }>>(
      API_ENDPOINTS.STATS.VERIFIED_SUPPLIERS
    );
    return response.data.success ? response.data.data.total : FALLBACK_VALUES.VERIFIED_SUPPLIERS;
  } catch (error) {
    return FALLBACK_VALUES.VERIFIED_SUPPLIERS;
  }
};

export const getQualityGuarantee = async (): Promise<number> => {
  try {
    const response = await apiClient.get<ApiResponse<{ percentage: number }>>(
      API_ENDPOINTS.STATS.QUALITY_GUARANTEE
    );
    return response.data.success ? response.data.data.percentage : FALLBACK_VALUES.QUALITY_GUARANTEE;
  } catch (error) {
    return FALLBACK_VALUES.QUALITY_GUARANTEE;
  }
};

/**
 * Contact Form Submission
 */
export const submitContactForm = async (data: ContactFormData): Promise<ApiResponse> => {
  try {
    const formData = new FormData();
    
    // Append form fields
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'file' && value instanceof File) {
        formData.append('file', value);
      } else if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });
    
    const response = await apiClient.post<ApiResponse>('/contact', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    toast.success('Message sent successfully! We will contact you soon.');
    return response.data;
  } catch (error) {
    throw new Error('Failed to submit contact form');
  }
};

/**
 * Service Query Form Submission
 */
export const submitServiceQuery = async (data: ServiceQueryFormData): Promise<ApiResponse> => {
  try {
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'file' && value instanceof File) {
        formData.append('file', value);
      } else if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });
    
    const response = await apiClient.post<ApiResponse>('/service-query', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    toast.success('Service query submitted! Our team will review and contact you.');
    return response.data;
  } catch (error) {
    throw new Error('Failed to submit service query');
  }
};

/**
 * Quote Request Submission
 */
export const submitQuoteRequest = async (data: QuoteRequestData): Promise<ApiResponse> => {
  try {
    const response = await apiClient.post<ApiResponse>('/quote-request', data);
    
    toast.success('Quote request submitted! We will send you a detailed quote soon.');
    return response.data;
  } catch (error) {
    throw new Error('Failed to submit quote request');
  }
};

/**
 * Newsletter Subscription
 */
export const subscribeNewsletter = async (email: string): Promise<ApiResponse> => {
  try {
    const response = await apiClient.post<ApiResponse>('/newsletter/subscribe', { email });
    
    toast.success('Successfully subscribed to our newsletter!');
    return response.data;
  } catch (error) {
    throw new Error('Failed to subscribe to newsletter');
  }
};

/**
 * File Upload Utility
 */
export const uploadFile = async (file: File, type: 'contact' | 'service-query' = 'contact'): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    
    const response = await apiClient.post<ApiResponse<{ url: string }>>('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data.data.url;
  } catch (error) {
    throw new Error('Failed to upload file');
  }
};

/**
 * Authentication Functions (for future my-account implementation)
 */
export const login = async (email: string, password: string): Promise<ApiResponse<{ token: string; user: any }>> => {
  try {
    const response = await apiClient.post<ApiResponse<{ token: string; user: any }>>('/auth/login', {
      email,
      password,
    });
    
    // Store token in localStorage
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('auth_token', response.data.data.token);
      toast.success('Login successful!');
    }
    
    return response.data;
  } catch (error) {
    throw new Error('Login failed');
  }
};

export const logout = async (): Promise<void> => {
  try {
    await apiClient.post('/auth/logout');
    localStorage.removeItem('auth_token');
    toast.success('Logged out successfully!');
  } catch (error) {
    // Even if logout fails on server, clear local token
    localStorage.removeItem('auth_token');
    console.error('Logout error:', error);
  }
};

/**
 * Utility Functions
 */

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('auth_token');
};

/**
 * Get current user info
 */
export const getCurrentUser = async (): Promise<any> => {
  try {
    const response = await apiClient.get('/auth/me');
    return response.data.data;
  } catch (error) {
    throw new Error('Failed to get user info');
  }
};

/**
 * Client Logos API Functions
 */

/**
 * Get All Client Logos
 * Falls back to default client list if API fails
 */
export const getClientLogos = async (): Promise<ClientData[]> => {
  // Skip API calls if disabled by feature flag
  if (!API_FEATURES.ENABLE_CLIENT_LOGOS_API) {
    console.log('🖼️ Client logos API disabled - using fallback values');
    return FALLBACK_VALUES.CLIENTS;
  }

  try {
    // Check cache first
    const cached = getCache('client_logos');
    if (cached !== null) {
      return cached;
    }

    const response = await apiClient.get<ApiResponse<ClientsResponse>>(
      API_ENDPOINTS.CLIENTS.ALL_CLIENTS
    );

    if (response.data.success && response.data.data.clients) {
      const clients = response.data.data.clients;
      // Cache the result for 1 hour
      setCache('client_logos', clients, 60 * 60 * 1000);
      return clients;
    }

    // Fallback to default values
    return FALLBACK_VALUES.CLIENTS;
  } catch (error) {
    console.warn('Failed to fetch client logos, using fallback:', error);
    return FALLBACK_VALUES.CLIENTS;
  }
};

/**
 * Get Featured Client Logos
 * Falls back to default client list if API fails
 */
export const getFeaturedClients = async (): Promise<ClientData[]> => {
  // Skip API calls if disabled by feature flag
  if (!API_FEATURES.ENABLE_CLIENT_LOGOS_API) {
    console.log('🖼️ Featured clients API disabled - using fallback values');
    return FALLBACK_VALUES.CLIENTS.slice(0, 8);
  }

  try {
    const cached = getCache('featured_clients');
    if (cached !== null) {
      return cached;
    }

    const response = await apiClient.get<ApiResponse<ClientsResponse>>(
      API_ENDPOINTS.CLIENTS.FEATURED_CLIENTS
    );

    if (response.data.success && response.data.data.clients) {
      const clients = response.data.data.clients;
      setCache('featured_clients', clients, 60 * 60 * 1000);
      return clients;
    }

    // Fallback to first 8 default clients
    return FALLBACK_VALUES.CLIENTS.slice(0, 8);
  } catch (error) {
    console.warn('Failed to fetch featured clients, using fallback:', error);
    return FALLBACK_VALUES.CLIENTS.slice(0, 8);
  }
};

/**
 * Get Industries Served
 * Falls back to default industries if API fails
 */
export const getIndustries = async (): Promise<string[]> => {
  // Skip API calls if disabled by feature flag
  if (!API_FEATURES.ENABLE_CLIENT_LOGOS_API) {
    console.log('🏭 Industries API disabled - using fallback values');
    return FALLBACK_VALUES.INDUSTRIES;
  }

  try {
    const cached = getCache('industries');
    if (cached !== null) {
      return cached;
    }

    const response = await apiClient.get<ApiResponse<{ industries: string[] }>>(
      API_ENDPOINTS.CLIENTS.INDUSTRIES
    );

    if (response.data.success && response.data.data.industries) {
      const industries = response.data.data.industries;
      setCache('industries', industries, 60 * 60 * 1000);
      return industries;
    }

    // Fallback to default values
    return FALLBACK_VALUES.INDUSTRIES;
  } catch (error) {
    console.warn('Failed to fetch industries, using fallback:', error);
    return FALLBACK_VALUES.INDUSTRIES;
  }
};

/**
 * Export the configured API client for custom requests
 */
export { apiClient };

/**
 * Cache management utilities
 */
export const cacheUtils = {
  clear: clearCache,
  get: getCache,
  set: setCache,
};

/**
 * Default export for common usage
 */
const api = {
  // Core
  healthCheck,
  
  // Statistics
  getClientSatisfaction,
  getAllStatistics,
  getTotalClients,
  getOrdersDelivered,
  getAverageDelivery,
  getVerifiedSuppliers,
  getQualityGuarantee,
  
  // Client Logos
  getClientLogos,
  getFeaturedClients,
  getIndustries,
  
  // Forms
  submitContactForm,
  submitServiceQuery,
  submitQuoteRequest,
  subscribeNewsletter,
  
  // Files
  uploadFile,
  
  // Authentication
  login,
  logout,
  isAuthenticated,
  getCurrentUser,
  
  // Utilities
  cache: cacheUtils,
};

export default api; 