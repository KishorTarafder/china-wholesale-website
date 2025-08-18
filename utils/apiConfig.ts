/**
 * API Configuration for China Wholesale Website
 * 
 * This file contains all API endpoints and configuration.
 * Easy to find, edit, and maintain all API settings in one place.
 * 
 * @author China Wholesale Dev Team
 * @version 1.0.0
 */

// =============================================================================
// API BASE CONFIGURATION
// =============================================================================

export const API_CONFIG = {
  // Base URL - Update this to your actual API endpoint
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'https://chwh.store/backend/api',
  
  // Request timeout in milliseconds
  TIMEOUT: 10000, // 10 seconds
  
  // Retry configuration
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  
  // Rate limiting (requests per minute)
  RATE_LIMIT: 60,
  
  // Default headers
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Client-Version': '1.0.0',
  },
};

// =============================================================================
// API ENDPOINTS
// =============================================================================

export const API_ENDPOINTS = {
  // Health and System
  HEALTH: '/health',
  STATUS: '/status',
  VERSION: '/version',
  
  // Statistics and Metrics
  STATS: {
    CLIENT_SATISFACTION: '/stats/client-satisfaction',
    TOTAL_CLIENTS: '/stats/total-clients',
    ORDERS_DELIVERED: '/stats/orders-delivered',
    AVERAGE_DELIVERY: '/stats/average-delivery',
    VERIFIED_SUPPLIERS: '/stats/verified-suppliers',
    QUALITY_GUARANTEE: '/stats/quality-guarantee',
    ALL_STATS: '/stats/all',
  },
  
  // Contact and Communication
  CONTACT: '/contact',
  SERVICE_QUERY: '/service-query',
  QUOTE_REQUEST: '/quote-request',
  NEWSLETTER: '/newsletter/subscribe',
  
  // File Management
  UPLOAD: '/upload',
  FILES: '/files',
  
  // Authentication (Future)
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  
  // User Management (Future)
  USER: {
    PROFILE: '/user/profile',
    ORDERS: '/user/orders',
    QUOTES: '/user/quotes',
    SETTINGS: '/user/settings',
  },
  
  // Business Intelligence (Future)
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    REPORTS: '/analytics/reports',
    INSIGHTS: '/analytics/insights',
  },
  
  // Client Logos and Partners
  CLIENTS: {
    ALL_CLIENTS: '/clients/all',
    FEATURED_CLIENTS: '/clients/featured',
    CLIENT_DETAILS: '/clients/details',
    INDUSTRIES: '/clients/industries',
  },
};

// =============================================================================
// FALLBACK VALUES
// =============================================================================

export const FALLBACK_VALUES = {
  // Statistics fallbacks when API fails
  CLIENT_SATISFACTION: 96, // Default to 96% as requested
  TOTAL_CLIENTS: 200,
  ORDERS_DELIVERED: 50000,
  AVERAGE_DELIVERY: 15,
  VERIFIED_SUPPLIERS: 1000,
  QUALITY_GUARANTEE: 100,
  
  // Client logos fallbacks when API fails
  CLIENTS: [
    { name: 'M.S. Traders', logo: 'MS', industry: 'Fashion & Apparel' },
    { name: 'Arif Trading', logo: 'AT', industry: 'Electronics & Gadgets' },
    { name: 'Diva Store BD', logo: 'DS', industry: 'Fashion & Apparel' },
    { name: 'TechLab Bangladesh', logo: 'TL', industry: 'Electronics & Gadgets' },
    { name: 'Fashion Point', logo: 'FP', industry: 'Fashion & Apparel' },
    { name: 'Smart Electronics', logo: 'SE', industry: 'Electronics & Gadgets' },
    { name: 'Globe Imports', logo: 'GI', industry: 'Home & Kitchen' },
    { name: 'Style Zone', logo: 'SZ', industry: 'Fashion & Apparel' },
    { name: 'Digital Dhaka', logo: 'DD', industry: 'Electronics & Gadgets' },
    { name: 'Beauty Bazaar', logo: 'BB', industry: 'Cosmetics & Health' },
    { name: 'Corporate Plus', logo: 'CP', industry: 'Corporate Gifts' },
    { name: 'E-Shop BD', logo: 'EB', industry: 'E-commerce & F-commerce' },
  ],
  
  INDUSTRIES: [
    'Fashion & Apparel',
    'Electronics & Gadgets',
    'Home & Kitchen',
    'Cosmetics & Health',
    'Corporate Gifts',
    'E-commerce & F-commerce',
  ],
  
  // Other fallbacks
  DEFAULT_TIMEOUT: 5000,
  DEFAULT_RETRY_ATTEMPTS: 2,
};

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  timestamp?: string;
  version?: string;
}

export interface StatisticsResponse {
  clientSatisfaction: number;
  totalClients: number;
  ordersDelivered: number;
  averageDelivery: number;
  verifiedSuppliers: number;
  qualityGuarantee: number;
  lastUpdated?: string;
}

export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  uptime: number;
  database?: {
    status: string;
    latency: number;
  };
  cache?: {
    status: string;
    hitRate: number;
  };
}

export interface ClientData {
  id?: string;
  name: string;
  logo: string; // Can be initials or actual logo URL
  logoUrl?: string; // Optional actual logo image URL
  industry: string;
  website?: string;
  description?: string;
  featured?: boolean;
  joinedDate?: string;
}

export interface ClientsResponse {
  clients: ClientData[];
  industries: string[];
  totalCount: number;
  lastUpdated?: string;
}

// =============================================================================
// ERROR HANDLING CONFIGURATION
// =============================================================================

export const ERROR_CONFIG = {
  // Error messages
  MESSAGES: {
    NETWORK_ERROR: 'Network error. Please check your connection and try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
    TIMEOUT_ERROR: 'Request timeout. Please try again.',
    UNAUTHORIZED: 'Authentication required. Please log in.',
    FORBIDDEN: 'Access denied. You do not have permission.',
    NOT_FOUND: 'Resource not found.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    RATE_LIMITED: 'Too many requests. Please wait and try again.',
    UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
  },
  
  // Status code mappings
  STATUS_CODES: {
    400: 'VALIDATION_ERROR',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    429: 'RATE_LIMITED',
    500: 'SERVER_ERROR',
    502: 'SERVER_ERROR',
    503: 'SERVER_ERROR',
    504: 'TIMEOUT_ERROR',
  } as const,
};

// =============================================================================
// ENVIRONMENT-SPECIFIC CONFIGURATIONS
// =============================================================================

export const getEnvironmentConfig = () => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isProduction = process.env.NODE_ENV === 'production';
  const isTest = process.env.NODE_ENV === 'test';

  return {
    isDevelopment,
    isProduction,
    isTest,
    
    // Logging configuration
    enableLogging: isDevelopment || isTest,
    enableErrorReporting: isProduction,
    
    // Performance configuration
    enableCaching: isProduction,
    enableRetry: !isTest,
    
    // Security configuration
    enableCSRF: isProduction,
    enableRateLimit: isProduction,
  };
};

// =============================================================================
// CACHE CONFIGURATION
// =============================================================================

export const CACHE_CONFIG = {
  // Cache durations in milliseconds
  DURATIONS: {
    STATISTICS: 5 * 60 * 1000, // 5 minutes
    HEALTH: 30 * 1000, // 30 seconds
    USER_DATA: 15 * 60 * 1000, // 15 minutes
    STATIC_DATA: 60 * 60 * 1000, // 1 hour
  },
  
  // Cache keys
  KEYS: {
    STATISTICS: 'api_statistics',
    CLIENT_SATISFACTION: 'api_client_satisfaction',
    HEALTH: 'api_health',
    USER_PROFILE: 'api_user_profile',
  },
};

// =============================================================================
// SECURITY CONFIGURATION
// =============================================================================

export const SECURITY_CONFIG = {
  // Allowed file types for uploads
  ALLOWED_FILE_TYPES: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  
  // Maximum file size (10MB)
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  
  // API Key header name (if using API keys)
  API_KEY_HEADER: 'X-API-Key',
  
  // CSRF token header
  CSRF_HEADER: 'X-CSRF-Token',
};

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_BD: /^(\+880|880|0)?1[3-9]\d{8}$/,
  PHONE_INTERNATIONAL: /^\+[1-9]\d{1,14}$/,
  URL: /^https?:\/\/.+/,
};

// =============================================================================
// EXPORT DEFAULT CONFIGURATION
// =============================================================================

export const defaultConfig = {
  ...API_CONFIG,
  endpoints: API_ENDPOINTS,
  fallbacks: FALLBACK_VALUES,
  errors: ERROR_CONFIG,
  cache: CACHE_CONFIG,
  security: SECURITY_CONFIG,
  environment: getEnvironmentConfig(),
  validation: VALIDATION_PATTERNS,
};

export default defaultConfig;
