'use client';

import { useState, useEffect, useCallback } from 'react';

interface UsePropertiesOptions {
  city?: string;
  property_type?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  page?: number;
  limit?: number;
}

interface Property {
  _id: string;
  title: string;
  description?: string;
  price: number;
  property_type: string;
  transaction_type: string;
  status: string;
  address?: string;
  city: string;
  province: string;
  neighborhood?: string;
  bedrooms?: number;
  bathrooms?: number;
  surface_area?: number;
  images: string[];
  features?: {
    garage?: boolean;
    parking?: boolean;
    pool?: boolean;
    basement?: boolean;
    air_conditioning?: boolean;
  };
  agent_id?: {
    _id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
  };
  created_at: string;
}

interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export function useProperties(options: UsePropertiesOptions = {}) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (options.city) params.append('city', options.city);
      if (options.property_type) params.append('property_type', options.property_type);
      if (options.minPrice) params.append('minPrice', options.minPrice.toString());
      if (options.maxPrice) params.append('maxPrice', options.maxPrice.toString());
      if (options.bedrooms) params.append('bedrooms', options.bedrooms.toString());
      if (options.page) params.append('page', options.page.toString());
      if (options.limit) params.append('limit', options.limit.toString());

      const response = await fetch(`/api/properties?${params.toString()}`);
      const result: PaginatedResponse<Property> = await response.json();

      if (result.success) {
        setProperties(result.data);
        setPagination(result.pagination);
      } else {
        setError('Failed to fetch properties');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [options.city, options.property_type, options.minPrice, options.maxPrice, options.bedrooms, options.page, options.limit]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  return { properties, loading, error, pagination, refetch: fetchProperties };
}

export function useProperty(id: string | null) {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchProperty = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/properties/${id}`);
        const result = await response.json();

        if (result.success) {
          setProperty(result.data);
        } else {
          setError('Property not found');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  return { property, loading, error };
}

// Lead interface
interface Lead {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  budget_min?: number;
  budget_max?: number;
  preferred_cities?: string[];
  property_types?: string[];
  bedrooms_min?: number;
  timeline?: string;
  status: string;
  source: string;
  notes?: string;
  qualification_score: number;
  agent_id?: {
    _id: string;
    first_name: string;
    last_name: string;
  };
  created_at: string;
}

export function useLeads(options: { status?: string; page?: number; limit?: number } = {}) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (options.status) params.append('status', options.status);
      if (options.page) params.append('page', options.page.toString());
      if (options.limit) params.append('limit', options.limit.toString());

      const response = await fetch(`/api/leads?${params.toString()}`);
      const result = await response.json();

      if (result.success) {
        setLeads(result.data);
        setStats(result.stats);
        setPagination(result.pagination);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [options.status, options.page, options.limit]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  return { leads, stats, loading, error, pagination, refetch: fetchLeads };
}

// Create lead mutation
export function useCreateLead() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createLead = useCallback(async (data: Partial<Lead>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success) {
        return result.data;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createLead, loading, error };
}

// Update lead mutation
export function useUpdateLead() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateLead = useCallback(async (id: string, data: Partial<Lead>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/leads/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success) {
        return result.data;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateLead, loading, error };
}

// Appointment interface
interface Appointment {
  _id: string;
  client_name: string;
  client_email: string;
  client_phone?: string;
  property_id?: Property;
  agent_id?: {
    _id: string;
    first_name: string;
    last_name: string;
  };
  date: string;
  time_slot: string;
  status: string;
  notes?: string;
  created_at: string;
}

export function useAppointments(options: { status?: string; date?: string } = {}) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (options.status) params.append('status', options.status);
        if (options.date) params.append('date', options.date);

        const response = await fetch(`/api/appointments?${params.toString()}`);
        const result = await response.json();

        if (result.success) {
          setAppointments(result.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [options.status, options.date]);

  return { appointments, loading, error };
}

export function useCreateAppointment() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createAppointment = useCallback(async (data: Partial<Appointment>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success) {
        return result.data;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createAppointment, loading, error };
}

// Agent interface
interface Agent {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  license_number?: string;
  bio?: string;
  photo?: string;
  specialties?: string[];
  languages?: string[];
  rating: number;
  reviews_count: number;
}

export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await fetch('/api/agents');
        const result = await response.json();

        if (result.success) {
          setAgents(result.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, []);

  return { agents, loading, error };
}

// Market data
interface MarketStats {
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  avgPricePerSqft: number;
  totalListings: number;
}

interface MarketData {
  current_stats: MarketStats | null;
  price_by_city: { _id: string; avgPrice: number; count: number }[];
  price_by_type: { _id: string; avgPrice: number; count: number }[];
}

export function useMarketData(city?: string, propertyType?: string) {
  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMarketData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (city) params.append('city', city);
        if (propertyType) params.append('property_type', propertyType);

        const response = await fetch(`/api/market?${params.toString()}`);
        const result = await response.json();

        if (result.success) {
          setData(result.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchMarketData();
  }, [city, propertyType]);

  return { data, loading, error };
}

// Search
interface SearchResult {
  properties: Property[];
  agents: Agent[];
  suggestions: { type: string; label: string }[];
}

export function useSearch(query: string) {
  const [results, setResults] = useState<SearchResult>({ properties: [], agents: [], suggestions: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults({ properties: [], agents: [], suggestions: [] });
      return;
    }

    const fetchSearch = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const result = await response.json();

        if (result.success) {
          setResults(result.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchSearch, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  return { results, loading, error };
}
