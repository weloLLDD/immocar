'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase/client';

export interface SearchSuggestion {
  id: string;
  type: 'city' | 'neighborhood' | 'property' | 'recent' | 'suggestion';
  label: string;
  subtitle?: string;
  icon?: string;
  metadata?: {
    propertyCount?: number;
    avgPrice?: number;
    province?: string;
  };
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: Record<string, unknown>;
  created_at: string;
  results_count?: number;
}

export function useSmartSearch() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<SearchSuggestion[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('immo_recent_searches');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setRecentSearches(parsed.slice(0, 5));
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  // Load saved searches
  useEffect(() => {
    const loadSavedSearches = async () => {
      const stored = localStorage.getItem('immo_saved_searches');
      if (stored) {
        try {
          setSavedSearches(JSON.parse(stored));
        } catch {
          // Ignore parse errors
        }
      }
    };
    loadSavedSearches();
  }, []);

  // Save to recent searches
  const saveRecentSearch = useCallback((search: SearchSuggestion) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(s => s.label !== search.label);
      const updated = [search, ...filtered].slice(0, 5);
      localStorage.setItem('immo_recent_searches', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Save search
  const saveSearch = useCallback((name: string, filters: Record<string, unknown>) => {
    const search: SavedSearch = {
      id: Date.now().toString(),
      name,
      filters,
      created_at: new Date().toISOString(),
    };
    setSavedSearches(prev => {
      const updated = [...prev, search];
      localStorage.setItem('immo_saved_searches', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Delete saved search
  const deleteSavedSearch = useCallback((id: string) => {
    setSavedSearches(prev => {
      const updated = prev.filter(s => s.id !== id);
      localStorage.setItem('immo_saved_searches', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Fetch suggestions
  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    const lowerQuery = searchQuery.toLowerCase();
    const results: SearchSuggestion[] = [];

    try {
      // Search cities
      const { data: cities } = await supabase
        .from('properties')
        .select('city, province')
        .ilike('city', `${searchQuery}%`)
        .limit(5);

      if (cities && cities.length > 0) {
        const uniqueCities = Array.from(new Set(cities.map(c => c.city)));
        uniqueCities.forEach((city) => {
          const province = cities.find(c => c.city === city)?.province;
          results.push({
            id: `city-${city}`,
            type: 'city',
            label: city,
            subtitle: province,
            icon: 'map-pin',
          });
        });
      }

      // Search neighborhoods
      const { data: neighborhoods } = await supabase
        .from('properties')
        .select('neighborhood, city')
        .ilike('neighborhood', `${searchQuery}%`)
        .not('neighborhood', 'is', null)
        .limit(5);

      if (neighborhoods && neighborhoods.length > 0) {
        const uniqueNeighborhoods = Array.from(new Set(neighborhoods.map(n => n.neighborhood)));
        uniqueNeighborhoods.slice(0, 3).forEach((neighborhood) => {
          const city = neighborhoods.find(n => n.neighborhood === neighborhood)?.city;
          if (neighborhood) {
            results.push({
              id: `neighborhood-${neighborhood}`,
              type: 'neighborhood',
              label: neighborhood,
              subtitle: city,
              icon: 'home',
            });
          }
        });
      }

      // AI-powered suggestions
      const aiSuggestions = generateAISuggestions(searchQuery);
      results.push(...aiSuggestions);

      setSuggestions(results.slice(0, 10));
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Generate AI suggestions based on query
  const generateAISuggestions = (searchQuery: string): SearchSuggestion[] => {
    const suggestions: SearchSuggestion[] = [];
    const lower = searchQuery.toLowerCase();

    // Budget patterns
    const budgetMatch = lower.match(/(\d+)\s*[kK]?/);
    if (budgetMatch || lower.includes('$')) {
      suggestions.push({
        id: 'ai-budget',
        type: 'suggestion',
        label: `Proprietes sous ${budgetMatch?.[1] || '500'}k$`,
        subtitle: 'Filtre intelligent',
        icon: 'dollar-sign',
      });
    }

    // Property type patterns
    if (lower.includes('maison') || lower.includes('house')) {
      suggestions.push({
        id: 'ai-house',
        type: 'suggestion',
        label: 'Maisons a vendre',
        subtitle: 'Toutes villes',
        icon: 'home',
      });
    }

    if (lower.includes('condo') || lower.includes('condominium')) {
      suggestions.push({
        id: 'ai-condo',
        type: 'suggestion',
        label: 'Condos a vendre',
        subtitle: 'Toutes villes',
        icon: 'building',
      });
    }

    if (lower.includes('chambre') || lower.includes('bedroom')) {
      const numMatch = lower.match(/(\d+)\s*chambre/);
      if (numMatch) {
        suggestions.push({
          id: 'ai-bedrooms',
          type: 'suggestion',
          label: `${numMatch[1]}+ chambres`,
          subtitle: 'Filtre intelligent',
          icon: 'bed',
        });
      }
    }

    // Popular searches
    if (lower.length >= 2) {
      const popular = [
        { label: 'Montreal', subtitle: 'Quebec' },
        { label: 'Toronto', subtitle: 'Ontario' },
        { label: 'Vancouver', subtitle: 'Colombie-Britannique' },
      ].filter(p => p.label.toLowerCase().includes(lower));

      popular.forEach((p, i) => {
        suggestions.push({
          id: `popular-${i}`,
          type: 'city',
          label: p.label,
          subtitle: p.subtitle,
          icon: 'map-pin',
        });
      });
    }

    return suggestions.slice(0, 3);
  };

  return {
    query,
    setQuery,
    suggestions,
    recentSearches,
    savedSearches,
    loading,
    isOpen,
    setIsOpen,
    fetchSuggestions,
    saveRecentSearch,
    saveSearch,
    deleteSavedSearch,
  };
}

// Popular Canadian cities for quick search
export const POPULAR_CITIES = [
  { city: 'Montreal', province: 'QC', avgPrice: 520000 },
  { city: 'Toronto', province: 'ON', avgPrice: 850000 },
  { city: 'Vancouver', province: 'BC', avgPrice: 1100000 },
  { city: 'Ottawa', province: 'ON', avgPrice: 580000 },
  { city: 'Calgary', province: 'AB', avgPrice: 480000 },
  { city: 'Edmonton', province: 'AB', avgPrice: 380000 },
  { city: 'Quebec', province: 'QC', avgPrice: 350000 },
  { city: 'Winnipeg', province: 'MB', avgPrice: 320000 },
  { city: 'Hamilton', province: 'ON', avgPrice: 650000 },
  { city: 'Laval', province: 'QC', avgPrice: 450000 },
];

// Search keywords mapping
export const SEARCH_KEYWORDS: Record<string, PropertyFilters> = {
  'luxury': { priceMin: 1000000 },
  'luxe': { priceMin: 1000000 },
  'starter': { priceMax: 350000 },
  'debutant': { priceMax: 350000 },
  'investment': { propertyType: 'duplex' },
  'investissement': { propertyType: 'duplex' },
  'family': { bedrooms: 3 },
  'famille': { bedrooms: 3 },
  'pet friendly': {},
  'animaux': {},
  'new construction': {},
  'neuf': {},
  'waterfront': {},
  'eau': {},
  'downtown': {},
  'centre-ville': {},
  'suburban': {},
  'banlieue': {},
};

interface PropertyFilters {
  priceMin?: number;
  priceMax?: number;
  propertyType?: string;
  bedrooms?: number;
}
