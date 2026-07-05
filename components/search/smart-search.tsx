'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Search,
  MapPin,
  Home,
  Building2,
  DollarSign,
  Bed,
  Clock,
  Star,
  TrendingUp,
  X,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSmartSearch, POPULAR_CITIES, type SearchSuggestion } from '@/lib/search/use-smart-search';

interface SmartSearchProps {
  className?: string;
  placeholder?: string;
  onSearch?: (query: string, filters?: Record<string, unknown>) => void;
  variant?: 'default' | 'hero' | 'compact';
}

export function SmartSearch({
  className,
  placeholder = 'Recherchez une ville, type de bien...',
  onSearch,
  variant = 'default'
}: SmartSearchProps) {
  const router = useRouter();
  const {
    query,
    setQuery,
    suggestions,
    recentSearches,
    loading,
    isOpen,
    setIsOpen,
    fetchSuggestions,
    saveRecentSearch,
  } = useSmartSearch();

  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 2) {
        fetchSuggestions(query);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query, fetchSuggestions]);

  const handleSelect = useCallback((suggestion: SearchSuggestion) => {
    saveRecentSearch(suggestion);

    // Build search URL based on suggestion type
    let searchUrl = '/properties?';

    switch (suggestion.type) {
      case 'city':
        searchUrl += `city=${encodeURIComponent(suggestion.label)}`;
        if (suggestion.subtitle) {
          searchUrl += `&province=${encodeURIComponent(suggestion.subtitle)}`;
        }
        break;
      case 'neighborhood':
        searchUrl += `neighborhood=${encodeURIComponent(suggestion.label)}`;
        break;
      case 'suggestion':
        // Parse suggestion into filters
        if (suggestion.label.includes('Maisons')) {
          searchUrl += 'propertyType=house';
        } else if (suggestion.label.includes('Condos')) {
          searchUrl += 'propertyType=condo';
        } else if (suggestion.label.includes('chambres')) {
          const match = suggestion.label.match(/(\d+)/);
          if (match) searchUrl += `bedrooms=${match[1]}`;
        } else if (suggestion.label.includes('sous')) {
          const match = suggestion.label.match(/(\d+)/);
          if (match) {
            const price = parseInt(match[1]) * 1000;
            searchUrl += `priceMax=${price}`;
          }
        }
        break;
      default:
        searchUrl += `q=${encodeURIComponent(suggestion.label)}`;
    }

    setIsOpen(false);

    if (onSearch) {
      onSearch(suggestion.label);
    } else {
      router.push(searchUrl);
    }
  }, [saveRecentSearch, setIsOpen, router, onSearch]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const totalItems = suggestions.length + recentSearches.length + POPULAR_CITIES.length;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, totalItems - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          const allItems = [...suggestions, ...recentSearches, ...POPULAR_CITIES.map(c => ({
            id: `city-${c.city}`,
            type: 'city' as const,
            label: c.city,
            subtitle: c.province,
          }))];
          if (allItems[selectedIndex]) {
            handleSelect(allItems[selectedIndex]);
          }
        } else if (query.trim()) {
          // Direct search
          saveRecentSearch({
            id: `search-${Date.now()}`,
            type: 'recent',
            label: query,
          });
          router.push(`/properties?q=${encodeURIComponent(query)}`);
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  }, [selectedIndex, suggestions, recentSearches, query, handleSelect, saveRecentSearch, setIsOpen, router]);

  const getIcon = (type: string, iconName?: string) => {
    switch (type) {
      case 'city':
        return <MapPin className="h-4 w-4 text-teal-500" />;
      case 'neighborhood':
        return <Home className="h-4 w-4 text-amber-500" />;
      case 'property':
        return <Building2 className="h-4 w-4 text-blue-500" />;
      case 'recent':
        return <Clock className="h-4 w-4 text-slate-400" />;
      case 'suggestion':
        return <Sparkles className="h-4 w-4 text-purple-500" />;
      default:
        if (iconName === 'dollar-sign') return <DollarSign className="h-4 w-4 text-green-500" />;
        if (iconName === 'bed') return <Bed className="h-4 w-4 text-indigo-500" />;
        return <Search className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div className={cn(
          "relative",
          variant === 'hero' && "w-full max-w-2xl mx-auto",
          className
        )}>
          <div className={cn(
            "relative flex items-center",
            variant === 'hero' && "bg-white rounded-2xl shadow-xl border"
          )}>
            <Search className={cn(
              "absolute left-4",
              variant === 'hero' ? "h-5 w-5 text-muted-foreground" : "h-4 w-4 text-muted-foreground"
            )} />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className={cn(
                variant === 'hero'
                  ? "h-14 pl-12 pr-4 text-lg rounded-2xl border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                  : variant === 'compact'
                    ? "h-10 pl-10"
                    : "h-12 pl-12"
              )}
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 h-8 w-8"
                onClick={() => setQuery('')}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {variant === 'hero' && (
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              {['Montreal', 'Toronto', 'Vancouver'].map((city) => (
                <Badge
                  key={city}
                  variant="secondary"
                  className="cursor-pointer hover:bg-teal-100 hover:text-teal-700 transition-colors"
                  onClick={() => router.push(`/properties?city=${city}`)}
                >
                  <MapPin className="h-3 w-3 mr-1" />
                  {city}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </PopoverTrigger>

      <PopoverContent
        className="w-[400px] p-0"
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <Command shouldFilter={false}>
          <CommandList className="max-h-[400px]">
            {loading ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                <div className="animate-pulse">Recherche en cours...</div>
              </div>
            ) : suggestions.length > 0 ? (
              <CommandGroup heading="Suggestions">
                {suggestions.map((suggestion, index) => (
                  <CommandItem
                    key={suggestion.id}
                    onSelect={() => handleSelect(suggestion)}
                    className={cn(
                      "cursor-pointer",
                      selectedIndex === index && "bg-accent"
                    )}
                  >
                    {getIcon(suggestion.type, suggestion.icon)}
                    <div className="ml-2 flex-1">
                      <span className="font-medium">{suggestion.label}</span>
                      {suggestion.subtitle && (
                        <span className="text-muted-foreground text-sm ml-2">
                          {suggestion.subtitle}
                        </span>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : query.length >= 2 ? (
              <CommandEmpty>
                <div className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    Aucun resultat pour "{query}"
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      saveRecentSearch({
                        id: `search-${Date.now()}`,
                        type: 'recent',
                        label: query,
                      });
                      router.push(`/properties?q=${encodeURIComponent(query)}`);
                      setIsOpen(false);
                    }}
                  >
                    Rechercher quand meme
                  </Button>
                </div>
              </CommandEmpty>
            ) : null}

            {recentSearches.length > 0 && !query && (
              <>
                <CommandGroup heading="Recent">
                  {recentSearches.map((search) => (
                    <CommandItem
                      key={search.id}
                      onSelect={() => handleSelect(search)}
                      className="cursor-pointer"
                    >
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="ml-2">{search.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {!query && (
              <CommandGroup heading="Villes populaires">
                {POPULAR_CITIES.slice(0, 6).map((city) => (
                  <CommandItem
                    key={city.city}
                    onSelect={() => handleSelect({
                      id: `city-${city.city}`,
                      type: 'city',
                      label: city.city,
                      subtitle: city.province,
                    })}
                    className="cursor-pointer"
                  >
                    <MapPin className="h-4 w-4 text-teal-500" />
                    <div className="ml-2 flex-1">
                      <span className="font-medium">{city.city}</span>
                      <span className="text-muted-foreground text-sm ml-2">
                        {city.province}
                      </span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      ~{(city.avgPrice / 1000).toFixed(0)}k$
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            <CommandSeparator />

            <div className="p-2">
              <Button
                variant="ghost"
                className="w-full justify-start text-muted-foreground"
                onClick={() => router.push('/properties')}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Voir toutes les proprietes
              </Button>
            </div>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
