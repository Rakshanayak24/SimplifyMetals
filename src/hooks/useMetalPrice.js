// src/hooks/useMetalPrice.js
import { useState, useEffect, useCallback } from 'react';
import { fetchMetalPrice } from '../services/metalPricesService';

/**
 * Hook that manages fetching + refreshing price for ONE metal.
 * Each metal tile gets its own instance → fully independent loading states.
 */
export function useMetalPrice(metalKey) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchMetalPrice(metalKey);
      setData(result);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Failed to fetch price');
    } finally {
      setLoading(false);
    }
  }, [metalKey]);

  // Initial fetch
  useEffect(() => {
    fetch();
  }, [fetch]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetch();
    }, 30_000);
    return () => clearInterval(interval);
  }, [fetch]);

  return { data, loading, error, refetch: fetch, lastUpdated };
}
