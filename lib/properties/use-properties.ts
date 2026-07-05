'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, Property, PropertyImage } from '@/lib/supabase/client';
import { PropertyFilters } from '@/components/properties/search-filters';

interface UsePropertiesParams {
  filters?: PropertyFilters;
  pageSize?: number;
  featuredOnly?: boolean;
}

interface UsePropertiesReturn {
  properties: (Property & { images: PropertyImage[] })[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  total: number;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

export function useProperties({
  filters = {},
  pageSize = 12,
  featuredOnly = false,
}: UsePropertiesParams = {}): UsePropertiesReturn {
  const [properties, setProperties] = useState<(Property & { images: PropertyImage[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  const abortControllerRef = useRef<AbortController | null>(null);
  const filtersRef = useRef(filters);

  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  const buildQuery = useCallback((from: number, to: number) => {
    let query = supabase
      .from('properties')
      .select(`
        *,
        images:property_images(*),
        agent:agents(
          *,
          profile:profiles(*),
          agency:agencies(*)
        )
      `, { count: 'exact' })
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (featuredOnly) {
      query = query.eq('is_featured', true);
    }

    // Apply filters
    if (filtersRef.current.province && filtersRef.current.province !== 'all') {
      query = query.eq('province', filtersRef.current.province);
    }

    if (filtersRef.current.city) {
      query = query.ilike('city', `%${filtersRef.current.city}%`);
    }

    if (filtersRef.current.neighborhood) {
      query = query.ilike('neighborhood', `%${filtersRef.current.neighborhood}%`);
    }

    if (filtersRef.current.propertyType && filtersRef.current.propertyType !== 'all') {
      query = query.eq('property_type', filtersRef.current.propertyType);
    }

    if (filtersRef.current.transactionType && filtersRef.current.transactionType !== 'all') {
      query = query.eq('transaction_type', filtersRef.current.transactionType);
    }

    if (filtersRef.current.priceMin) {
      query = query.gte('price', filtersRef.current.priceMin);
    }

    if (filtersRef.current.priceMax) {
      query = query.lte('price', filtersRef.current.priceMax);
    }

    if (filtersRef.current.bedrooms) {
      query = query.gte('bedrooms', filtersRef.current.bedrooms);
    }

    if (filtersRef.current.bathrooms) {
      query = query.gte('bathrooms', filtersRef.current.bathrooms);
    }

    if (filtersRef.current.surfaceMin) {
      query = query.gte('surface_area', filtersRef.current.surfaceMin);
    }

    if (filtersRef.current.surfaceMax) {
      query = query.lte('surface_area', filtersRef.current.surfaceMax);
    }

    if (filtersRef.current.garage) {
      query = query.eq('garage', true);
    }

    if (filtersRef.current.pool) {
      query = query.eq('pool', true);
    }

    if (filtersRef.current.basement) {
      query = query.eq('basement', true);
    }

    if (filtersRef.current.airConditioning) {
      query = query.eq('air_conditioning', true);
    }

    // Show only available properties by default
    query = query.in('status', ['available', 'pending']);

    return query;
  }, [featuredOnly]);

  const fetchProperties = useCallback(async (reset = false) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const currentPage = reset ? 0 : page;
      const from = currentPage * pageSize;
      const to = from + pageSize - 1;

      const { data, error: fetchError, count } = await buildQuery(from, to);

      if (fetchError) {
        throw fetchError;
      }

      const typedData = data as (Property & { images: PropertyImage[] })[];

      if (reset) {
        setProperties(typedData);
        setPage(1);
      } else {
        setProperties((prev) => [...prev, ...typedData]);
        setPage(currentPage + 1);
      }

      setTotal(count || 0);
      setHasMore((count || 0) > (currentPage + 1) * pageSize);
    } catch (err) {
      if (!(err instanceof Error && err.name === 'AbortError')) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      }
    } finally {
      setLoading(false);
    }
  }, [buildQuery, page, pageSize]);

  const loadMore = useCallback(async () => {
    if (!loading && hasMore) {
      await fetchProperties();
    }
  }, [fetchProperties, loading, hasMore]);

  const refresh = useCallback(async () => {
    setPage(0);
    setProperties([]);
    await fetchProperties(true);
  }, [fetchProperties]);

  // Initial fetch and filter changes
  useEffect(() => {
    setPage(0);
    setProperties([]);
    fetchProperties(true);
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    if (page === 0) {
      fetchProperties(true);
    }
  }, [page === 0]);

  return {
    properties,
    loading,
    error,
    hasMore,
    total,
    loadMore,
    refresh,
  };
}

// Hook for infinite scroll
export function useInfiniteScroll(
  callback: () => void,
  options: { threshold?: number; enabled?: boolean } = {}
) {
  const { threshold = 200, enabled = true } = options;
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          callback();
        }
      },
      { rootMargin: `${threshold}px` }
    );

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [callback, threshold, enabled]);

  return sentinelRef;
}
