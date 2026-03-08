import { useState, useEffect, useCallback } from 'react';
import { queryAnalytics, QueryParams } from '../services/analyticsService';
import { QueryResult } from '../types';

export interface UseAnalyticsResult {
  data: QueryResult[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAnalytics(params: QueryParams | null): UseAnalyticsResult {
  const [data, setData] = useState<QueryResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!params) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await queryAnalytics(params);
      setData(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load analytics';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [JSON.stringify(params)]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}
