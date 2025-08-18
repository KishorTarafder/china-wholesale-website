/**
 * API Overrides for Development
 * 
 * This file contains temporary overrides to disable API calls
 * until the backend endpoints are ready.
 * 
 * @author China Wholesale Dev Team
 * @version 1.0.0
 */

// Feature flags to control API behavior
export const API_FEATURES = {
  // Disable statistics and client logos API calls (shows fallback values only)
  ENABLE_STATISTICS_API: false,
  ENABLE_CLIENT_LOGOS_API: false,
  
  // Disable error toasts for disabled features
  SHOW_STATISTICS_ERRORS: false,
  SHOW_CLIENT_LOGOS_ERRORS: false,
  
  // Enable other API endpoints
  ENABLE_CONTACT_API: true,
  ENABLE_HEALTH_CHECK: true,
};

// Override configuration for statistics
export const STATISTICS_MODE = {
  // Use only fallback values (no API calls)
  USE_FALLBACKS_ONLY: true,
  
  // Client satisfaction rate (96% as requested)
  CLIENT_SATISFACTION_FALLBACK: 96,
  
  // Show loading states
  SHOW_LOADING: false,
  
  // Show last updated timestamps
  SHOW_TIMESTAMPS: false,
};

export default {
  features: API_FEATURES,
  statistics: STATISTICS_MODE,
};
