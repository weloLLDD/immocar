'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Search, SlidersHorizontal, X, MapPin, Home, DollarSign, Ruler, ChevronDown, ChevronUp } from 'lucide-react';
import { PROVINCES, PROPERTY_TYPES, TRANSACTION_TYPES } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const filterSchema = z.object({
  province: z.string().optional(),
  city: z.string().optional(),
  neighborhood: z.string().optional(),
  propertyType: z.enum(['all', 'house', 'apartment', 'condo', 'duplex', 'land', 'office', 'commercial']).optional(),
  transactionType: z.enum(['all', 'sale', 'rent']).optional(),
  priceMin: z.number().optional(),
  priceMax: z.number().optional(),
  bedrooms: z.number().optional(),
  bathrooms: z.number().optional(),
  surfaceMin: z.number().optional(),
  surfaceMax: z.number().optional(),
  parking: z.boolean().optional(),
  garage: z.boolean().optional(),
  pool: z.boolean().optional(),
  basement: z.boolean().optional(),
  airConditioning: z.boolean().optional(),
});

export type PropertyFilters = z.infer<typeof filterSchema>;

interface SearchFiltersProps {
  filters: PropertyFilters;
  onFiltersChange: (filters: PropertyFilters) => void;
  totalResults?: number;
  lang?: 'fr' | 'en';
}

export function SearchFilters({ filters, onFiltersChange, totalResults, lang = 'fr' }: SearchFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const handleFilterChange = (key: keyof PropertyFilters, value: unknown) => {
    onFiltersChange({
      ...filters,
      [key]: value === 'all' ? undefined : value,
    });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const activeFilterCount = Object.entries(filters).filter(([_, value]) => value !== undefined && value !== '' && value !== 'all').length;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Location */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <MapPin className="h-4 w-4 text-teal-500" />
          <span>{lang === 'fr' ? 'Localisation' : 'Location'}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>{lang === 'fr' ? 'Province' : 'Province'}</Label>
            <Select value={filters.province || 'all'} onValueChange={(v) => handleFilterChange('province', v)}>
              <SelectTrigger>
                <SelectValue placeholder={lang === 'fr' ? 'Toutes' : 'All'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'fr' ? 'Toutes les provinces' : 'All provinces'}</SelectItem>
                {PROVINCES.map((p) => (
                  <SelectItem key={p.code} value={p.code}>
                    {lang === 'fr' ? p.name_fr : p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{lang === 'fr' ? 'Ville' : 'City'}</Label>
            <Input
              placeholder={lang === 'fr' ? 'Entrez une ville' : 'Enter a city'}
              value={(filters.city as string) || ''}
              onChange={(e) => handleFilterChange('city', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Property Type */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Home className="h-4 w-4 text-teal-500" />
          <span>{lang === 'fr' ? 'Type de propriete' : 'Property Type'}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>{lang === 'fr' ? 'Transaction' : 'Transaction'}</Label>
            <Select value={filters.transactionType || 'all'} onValueChange={(v) => handleFilterChange('transactionType', v)}>
              <SelectTrigger>
                <SelectValue placeholder={lang === 'fr' ? 'Toutes' : 'All'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'fr' ? 'Achat et location' : 'Buy and Rent'}</SelectItem>
                <SelectItem value="sale">{lang === 'fr' ? 'Achat' : 'For Sale'}</SelectItem>
                <SelectItem value="rent">{lang === 'fr' ? 'Location' : 'For Rent'}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{lang === 'fr' ? 'Type' : 'Type'}</Label>
            <Select value={filters.propertyType || 'all'} onValueChange={(v) => handleFilterChange('propertyType', v)}>
              <SelectTrigger>
                <SelectValue placeholder={lang === 'fr' ? 'Tous' : 'All'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'fr' ? 'Tous les types' : 'All types'}</SelectItem>
                {Object.entries(PROPERTY_TYPES).map(([key, value]) => (
                  <SelectItem key={key} value={key}>
                    {lang === 'fr' ? value.fr : value.en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Price */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <DollarSign className="h-4 w-4 text-teal-500" />
          <span>{lang === 'fr' ? 'Prix' : 'Price'}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>{lang === 'fr' ? 'Minimum' : 'Minimum'}</Label>
            <Input
              type="number"
              placeholder="0"
              value={filters.priceMin || ''}
              onChange={(e) => handleFilterChange('priceMin', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
          <div className="space-y-2">
            <Label>{lang === 'fr' ? 'Maximum' : 'Maximum'}</Label>
            <Input
              type="number"
              placeholder={lang === 'fr' ? 'Aucun plafond' : 'No limit'}
              value={filters.priceMax || ''}
              onChange={(e) => handleFilterChange('priceMax', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
        </div>
      </div>

      {/* Rooms */}
      <div className="space-y-4">
        <Label>{lang === 'fr' ? 'Chambres et salles de bain' : 'Bedrooms and Bathrooms'}</Label>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs">{lang === 'fr' ? 'Chambres min.' : 'Bedrooms min.'}</Label>
            <Select
              value={filters.bedrooms?.toString() || 'any'}
              onValueChange={(v) => handleFilterChange('bedrooms', v === 'any' ? undefined : Number(v))}
            >
              <SelectTrigger>
                <SelectValue placeholder={lang === 'fr' ? 'Peu importe' : 'Any'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">{lang === 'fr' ? 'Peu importe' : 'Any'}</SelectItem>
                {[1, 2, 3, 4, 5].map((n) => (
                  <SelectItem key={n} value={n.toString()}>
                    {n}+
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs">{lang === 'fr' ? 'S.d.b. min.' : 'Baths min.'}</Label>
            <Select
              value={filters.bathrooms?.toString() || 'any'}
              onValueChange={(v) => handleFilterChange('bathrooms', v === 'any' ? undefined : Number(v))}
            >
              <SelectTrigger>
                <SelectValue placeholder={lang === 'fr' ? 'Peu importe' : 'Any'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">{lang === 'fr' ? 'Peu importe' : 'Any'}</SelectItem>
                {[1, 2, 3, 4].map((n) => (
                  <SelectItem key={n} value={n.toString()}>
                    {n}+
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Surface */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Ruler className="h-4 w-4 text-teal-500" />
          <span>{lang === 'fr' ? 'Surface (pi²)' : 'Area (sq ft)'}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>{lang === 'fr' ? 'Minimum' : 'Minimum'}</Label>
            <Input
              type="number"
              placeholder="0"
              value={filters.surfaceMin || ''}
              onChange={(e) => handleFilterChange('surfaceMin', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
          <div className="space-y-2">
            <Label>{lang === 'fr' ? 'Maximum' : 'Maximum'}</Label>
            <Input
              type="number"
              placeholder={lang === 'fr' ? 'Aucun maximum' : 'No limit'}
              value={filters.surfaceMax || ''}
              onChange={(e) => handleFilterChange('surfaceMax', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
        </div>
      </div>

      {/* Advanced: Features */}
      <button
        type="button"
        className="flex items-center gap-2 text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors"
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
        {lang === 'fr' ? 'Plus de criteres' : 'More filters'}
      </button>

      {showAdvanced && (
        <div className="space-y-4 animate-in slide-up">
          <Label>{lang === 'fr' ? 'Caracteristiques' : 'Features'}</Label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: 'garage', label: lang === 'fr' ? 'Garage' : 'Garage' },
              { key: 'pool', label: lang === 'fr' ? 'Piscine' : 'Pool' },
              { key: 'basement', label: lang === 'fr' ? 'Sous-sol' : 'Basement' },
              { key: 'airConditioning', label: lang === 'fr' ? 'Climatisation' : 'Air Conditioning' },
            ].map((feature) => (
              <label
                key={feature.key}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                  filters[feature.key as keyof PropertyFilters]
                    ? 'bg-teal-50 border-teal-300 dark:bg-teal-950 dark:border-teal-700'
                    : 'hover:bg-muted/50'
                )}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={!!filters[feature.key as keyof PropertyFilters]}
                  onChange={(e) => handleFilterChange(feature.key as keyof PropertyFilters, e.target.checked)}
                />
                <div
                  className={cn(
                    'h-4 w-4 rounded border-2 flex items-center justify-center transition-colors',
                    filters[feature.key as keyof PropertyFilters]
                      ? 'bg-teal-500 border-teal-500'
                      : 'border-muted-foreground'
                  )}
                >
                  {filters[feature.key as keyof PropertyFilters] && (
                    <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-sm">{feature.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Clear & Apply */}
      <div className="flex gap-3 pt-4 border-t">
        <Button variant="outline" className="flex-1" onClick={clearFilters}>
          {lang === 'fr' ? 'Reinitialiser' : 'Reset'}
        </Button>
        <Button
          className="flex-1 btn-primary"
          onClick={() => setMobileSheetOpen(false)}
        >
          {lang === 'fr' ? 'Appliquer' : 'Apply'}
          {totalResults !== undefined && (
            <span className="ml-2">({totalResults})</span>
          )}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Desktop filters */}
      <div className="hidden md:block">
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Province */}
            <Select value={filters.province || 'all'} onValueChange={(v) => handleFilterChange('province', v)}>
              <SelectTrigger className="w-[160px]">
                <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder={lang === 'fr' ? 'Province' : 'Province'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'fr' ? 'Toutes' : 'All'}</SelectItem>
                {PROVINCES.map((p) => (
                  <SelectItem key={p.code} value={p.code}>
                    {lang === 'fr' ? p.name_fr : p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* City */}
            <Input
              className="w-[180px]"
              placeholder={lang === 'fr' ? 'Ville' : 'City'}
              value={(filters.city as string) || ''}
              onChange={(e) => handleFilterChange('city', e.target.value)}
            />

            {/* Transaction Type */}
            <Select value={filters.transactionType || 'all'} onValueChange={(v) => handleFilterChange('transactionType', v)}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder={lang === 'fr' ? 'Transaction' : 'Type'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'fr' ? 'Tout' : 'All'}</SelectItem>
                <SelectItem value="sale">{lang === 'fr' ? 'Achat' : 'Sale'}</SelectItem>
                <SelectItem value="rent">{lang === 'fr' ? 'Location' : 'Rent'}</SelectItem>
              </SelectContent>
            </Select>

            {/* Property Type */}
            <Select value={filters.propertyType || 'all'} onValueChange={(v) => handleFilterChange('propertyType', v)}>
              <SelectTrigger className="w-[140px]">
                <Home className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder={lang === 'fr' ? 'Type' : 'Type'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === 'fr' ? 'Tous' : 'All'}</SelectItem>
                {Object.entries(PROPERTY_TYPES).map(([key, value]) => (
                  <SelectItem key={key} value={key}>
                    {lang === 'fr' ? value.fr : value.en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Price Range */}
            <div className="flex items-center gap-2">
              <Input
                type="number"
                className="w-[120px]"
                placeholder={lang === 'fr' ? 'Prix min' : 'Min price'}
                value={filters.priceMin || ''}
                onChange={(e) => handleFilterChange('priceMin', e.target.value ? Number(e.target.value) : undefined)}
              />
              <span className="text-muted-foreground">-</span>
              <Input
                type="number"
                className="w-[120px]"
                placeholder={lang === 'fr' ? 'Prix max' : 'Max price'}
                value={filters.priceMax || ''}
                onChange={(e) => handleFilterChange('priceMax', e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>

            {/* Mobile filter button */}
            <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="relative">
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  {lang === 'fr' ? 'Plus de filtres' : 'More filters'}
                  {activeFilterCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center bg-teal-500 text-white border-0">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[350px] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>{lang === 'fr' ? 'Filtres' : 'Filters'}</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Active filters */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t">
              <span className="text-sm text-muted-foreground">
                {lang === 'fr' ? 'Filtres actifs:' : 'Active filters:'}
              </span>
              {filters.province && (
                <Badge variant="secondary" className="cursor-pointer hover:bg-destructive/10" onClick={() => handleFilterChange('province', undefined)}>
                  {PROVINCES.find(p => p.code === filters.province)?.name_fr}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              )}
              {filters.city && (
                <Badge variant="secondary" className="cursor-pointer hover:bg-destructive/10" onClick={() => handleFilterChange('city', undefined)}>
                  {filters.city}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              )}
              {filters.propertyType && (
                <Badge variant="secondary" className="cursor-pointer hover:bg-destructive/10" onClick={() => handleFilterChange('propertyType', undefined)}>
                  {PROPERTY_TYPES[filters.propertyType as keyof typeof PROPERTY_TYPES]?.fr}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              )}
              {filters.transactionType && (
                <Badge variant="secondary" className="cursor-pointer hover:bg-destructive/10" onClick={() => handleFilterChange('transactionType', undefined)}>
                  {TRANSACTION_TYPES[filters.transactionType as keyof typeof TRANSACTION_TYPES]?.fr}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              )}
              <Button variant="ghost" size="sm" className="text-muted-foreground h-7" onClick={clearFilters}>
                {lang === 'fr' ? 'Effacer tout' : 'Clear all'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filters */}
      <div className="md:hidden">
        <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="w-full relative">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              {lang === 'fr' ? 'Filtres' : 'Filters'}
              {activeFilterCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center bg-teal-500 text-white border-0">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[350px] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{lang === 'fr' ? 'Filtres' : 'Filters'}</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <FilterContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
