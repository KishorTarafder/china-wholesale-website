/**
 * Custom Hook for Client Logos Data
 * 
 * Manages fetching and state for client logos with API integration and fallbacks
 * 
 * @author China Wholesale Dev Team
 * @version 1.0.0
 */

import { useState, useEffect, useCallback } from 'react';
import api from '@/utils/api';
import type { ClientData } from '@/utils/apiConfig';

interface UseClientLogosOptions {
  autoFetch?: boolean;
  featured?: boolean;
  refreshInterval?: number;
}

interface UseClientLogosReturn {
  clients: ClientData[];
  industries: string[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
  clearCache: () => void;
}

export const useClientLogos = (options: UseClientLogosOptions = {}): UseClientLogosReturn => {
  const {
    autoFetch = true,
    featured = false,
    refreshInterval = 0,
  } = options;

  const [clients, setClients] = useState<ClientData[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [clientsData, industriesData] = await Promise.all([
        featured ? api.getFeaturedClients() : api.getClientLogos(),
        api.getIndustries(),
      ]);

      setClients(clientsData);
      setIndustries(industriesData);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to fetch client data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch client data');
    } finally {
      setLoading(false);
    }
  }, [featured]);

  const refresh = useCallback(async () => {
    await fetchClients();
  }, [fetchClients]);

  const clearCache = useCallback(() => {
    api.cache.clear();
    refresh();
  }, [refresh]);

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetchClients();
    }
  }, [autoFetch, fetchClients]);

  // Auto-refresh interval
  useEffect(() => {
    if (refreshInterval > 0) {
      const interval = setInterval(refresh, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [refresh, refreshInterval]);

  return {
    clients,
    industries,
    loading,
    error,
    lastUpdated,
    refresh,
    clearCache,
  };
};

export default useClientLogos;








