/**
 * Custom Hook for Statistics Data (Fixed Version)
 * 
 * Provides easy access to statistics with automatic fallbacks,
 * caching, and error handling. Uses overrides to prevent API calls.
 * 
 * @author China Wholesale Dev Team
 * @version 1.0.0
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/utils/api';
import type { StatisticsResponse } from '@/utils/apiConfig';
import { API_FEATURES, STATISTICS_MODE } from '@/utils/apiOverrides';

interface UseStatisticsOptions {
  // Auto-fetch on mount
  autoFetch?: boolean;
  // Refresh interval in milliseconds (0 = no auto refresh)
  refreshInterval?: number;
  // Use individual API calls instead of bulk fetch
  useIndividualCalls?: boolean;
}

interface UseStatisticsReturn {
  // Data
  statistics: StatisticsResponse;
  clientSatisfaction: number;
  totalClients: number;
  ordersDelivered: number;
  averageDelivery: number;
  verifiedSuppliers: number;
  qualityGuarantee: number;
  
  // State
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  
  // Actions
  refresh: () => Promise<void>;
  refreshSatisfaction: () => Promise<void>;
  clearCache: () => void;
}

/**
 * Hook for managing statistics data (with overrides)
 */
export const useStatistics = (options: UseStatisticsOptions = {}): UseStatisticsReturn => {
  // Override auto-fetch based on feature flags
  const {
    autoFetch = STATISTICS_MODE.USE_FALLBACKS_ONLY ? false : true,
    refreshInterval = 0,
    useIndividualCalls = false,
  } = options;

  // State with fallback values (including 96% client satisfaction)
  const [statistics, setStatistics] = useState<StatisticsResponse>({
    clientSatisfaction: STATISTICS_MODE.CLIENT_SATISFACTION_FALLBACK, // 96% as requested
    totalClients: 200,
    ordersDelivered: 50000,
    averageDelivery: 15,
    verifiedSuppliers: 1000,
    qualityGuarantee: 100,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(
    STATISTICS_MODE.SHOW_TIMESTAMPS ? new Date() : null
  );

  /**
   * Fetch all statistics at once (respects feature flags)
   */
  const fetchAllStatistics = useCallback(async () => {
    // Skip API calls if disabled by feature flag
    if (!API_FEATURES.ENABLE_STATISTICS_API || STATISTICS_MODE.USE_FALLBACKS_ONLY) {
      console.log('📊 Statistics API disabled - using fallback values');
      return;
    }

    try {
      setLoading(STATISTICS_MODE.SHOW_LOADING);
      setError(null);

      const stats = await api.getAllStatistics();
      setStatistics(stats);
      setLastUpdated(new Date());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch statistics';
      
      if (API_FEATURES.SHOW_STATISTICS_ERRORS) {
        setError(errorMessage);
      }
      
      console.warn('Statistics fetch error (using fallbacks):', errorMessage);
      // Keep existing fallback values
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetch statistics individually (respects feature flags)
   */
  const fetchIndividualStatistics = useCallback(async () => {
    // Skip API calls if disabled
    if (!API_FEATURES.ENABLE_STATISTICS_API || STATISTICS_MODE.USE_FALLBACKS_ONLY) {
      console.log('📊 Individual statistics API disabled - using fallback values');
      return;
    }

    try {
      setLoading(STATISTICS_MODE.SHOW_LOADING);
      setError(null);

      // Fetch all stats in parallel
      const [
        clientSatisfaction,
        totalClients,
        ordersDelivered,
        averageDelivery,
        verifiedSuppliers,
        qualityGuarantee,
      ] = await Promise.all([
        api.getClientSatisfaction(),
        api.getTotalClients(),
        api.getOrdersDelivered(),
        api.getAverageDelivery(),
        api.getVerifiedSuppliers(),
        api.getQualityGuarantee(),
      ]);

      setStatistics({
        clientSatisfaction,
        totalClients,
        ordersDelivered,
        averageDelivery,
        verifiedSuppliers,
        qualityGuarantee,
      });

      setLastUpdated(new Date());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch statistics';
      
      if (API_FEATURES.SHOW_STATISTICS_ERRORS) {
        setError(errorMessage);
      }
      
      console.warn('Individual statistics fetch error (using fallbacks):', errorMessage);
      // Keep existing fallback values
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Refresh all statistics (respects feature flags)
   */
  const refresh = useCallback(async () => {
    if (useIndividualCalls) {
      await fetchIndividualStatistics();
    } else {
      await fetchAllStatistics();
    }
  }, [useIndividualCalls, fetchAllStatistics, fetchIndividualStatistics]);

  /**
   * Refresh only client satisfaction (respects feature flags)
   */
  const refreshSatisfaction = useCallback(async () => {
    // Skip API calls if disabled
    if (!API_FEATURES.ENABLE_STATISTICS_API || STATISTICS_MODE.USE_FALLBACKS_ONLY) {
      console.log('📊 Client satisfaction API disabled - using fallback value (96%)');
      return;
    }

    try {
      setLoading(STATISTICS_MODE.SHOW_LOADING);
      const satisfaction = await api.getClientSatisfaction();
      setStatistics(prev => ({
        ...prev,
        clientSatisfaction: satisfaction,
      }));
      setLastUpdated(new Date());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch client satisfaction';
      
      if (API_FEATURES.SHOW_STATISTICS_ERRORS) {
        setError(errorMessage);
      }
      
      console.warn('Client satisfaction fetch error (using fallback 96%):', errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Clear cache
   */
  const clearCache = useCallback(() => {
    api.cache.clear();
  }, []);

  // Auto-fetch on mount (disabled by default with overrides)
  useEffect(() => {
    if (autoFetch && API_FEATURES.ENABLE_STATISTICS_API && !STATISTICS_MODE.USE_FALLBACKS_ONLY) {
      refresh();
    }
  }, [autoFetch, refresh]);

  // Auto-refresh interval (disabled when using fallbacks only)
  useEffect(() => {
    if (refreshInterval > 0 && API_FEATURES.ENABLE_STATISTICS_API && !STATISTICS_MODE.USE_FALLBACKS_ONLY) {
      const interval = setInterval(() => {
        refresh();
      }, refreshInterval);

      return () => clearInterval(interval);
    }
  }, [refreshInterval, refresh]);

  return {
    // Data
    statistics,
    clientSatisfaction: statistics.clientSatisfaction,
    totalClients: statistics.totalClients,
    ordersDelivered: statistics.ordersDelivered,
    averageDelivery: statistics.averageDelivery,
    verifiedSuppliers: statistics.verifiedSuppliers,
    qualityGuarantee: statistics.qualityGuarantee,
    
    // State
    loading,
    error,
    lastUpdated,
    
    // Actions
    refresh,
    refreshSatisfaction,
    clearCache,
  };
};

/**
 * Hook specifically for client satisfaction rate (with overrides)
 * Always returns 96% when API is disabled
 */
export const useClientSatisfaction = (autoFetch: boolean = false) => {
  const [satisfaction, setSatisfaction] = useState<number>(STATISTICS_MODE.CLIENT_SATISFACTION_FALLBACK);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSatisfaction = useCallback(async () => {
    // Skip API calls if disabled
    if (!API_FEATURES.ENABLE_STATISTICS_API || STATISTICS_MODE.USE_FALLBACKS_ONLY) {
      console.log('📊 Client satisfaction API disabled - using fallback (96%)');
      return;
    }

    try {
      setLoading(STATISTICS_MODE.SHOW_LOADING);
      setError(null);
      const result = await api.getClientSatisfaction();
      setSatisfaction(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch satisfaction rate';
      
      if (API_FEATURES.SHOW_STATISTICS_ERRORS) {
        setError(errorMessage);
      }
      
      console.warn('Client satisfaction error (using fallback 96%):', errorMessage);
      // Keep fallback value (96%)
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch && API_FEATURES.ENABLE_STATISTICS_API && !STATISTICS_MODE.USE_FALLBACKS_ONLY) {
      fetchSatisfaction();
    }
  }, [autoFetch, fetchSatisfaction]);

  return {
    satisfaction,
    loading,
    error,
    refresh: fetchSatisfaction,
  };
};

export default useStatistics;