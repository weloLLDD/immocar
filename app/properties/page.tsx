'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useProperties } from '@/lib/mongodb/hooks';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Building2,
  MapPin,
  Bed,
  Bath,
  Square,
  Heart,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

function formatPrice(price: number) {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

interface Property {
  _id: string;
  title: string;
  price: number;
  property_type: string;
  transaction_type: string;
  city: string;
  province: string;
  neighborhood?: string;
  bedrooms?: number;
  bathrooms?: number;
  surface_area?: number;
  images: string[];
}

function PropertyCard({ property }: { property: Property }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link href={`/properties/${property._id}`}>
      <Card
        className="group cursor-pointer overflow-hidden hover:shadow-xl transition-all duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          {property.images?.[0] ? (
            <Image
              src={property.images[0]}
              alt={property.title}
              fill
              className={`object-cover transition-transform duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}
            />
          ) : (
            <div className="absolute inset-0 bg-muted flex items-center justify-center">
              <Building2 className="h-12 w-12 text-muted-foreground/30" />
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            <Badge className="bg-teal-500 hover:bg-teal-600">
              {property.transaction_type === 'sale' ? 'A vendre' : 'A louer'}
            </Badge>
            <Badge variant="secondary" className="bg-white/90 text-slate-900">
              {property.property_type}
            </Badge>
          </div>

          <button
            className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
            onClick={(e) => e.preventDefault()}
          >
            <Heart className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-1 text-muted-foreground text-sm mb-2">
            <MapPin className="h-3 w-3" />
            <span>{property.neighborhood ? `${property.neighborhood}, ` : ''}{property.city}</span>
          </div>

          <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-teal-600 transition-colors">
            {property.title}
          </h3>

          <p className="text-2xl font-bold text-primary mb-3">
            {formatPrice(property.price)}
            {property.transaction_type === 'rent' && <span className="text-sm font-normal">/mois</span>}
          </p>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {property.bedrooms && (
              <div className="flex items-center gap-1">
                <Bed className="h-4 w-4" />
                <span>{property.bedrooms} ch.</span>
              </div>
            )}
            {property.bathrooms && (
              <div className="flex items-center gap-1">
                <Bath className="h-4 w-4" />
                <span>{property.bathrooms} s.b.</span>
              </div>
            )}
            {property.surface_area && (
              <div className="flex items-center gap-1">
                <Square className="h-4 w-4" />
                <span>{property.surface_area.toLocaleString()} pi2</span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}

function PropertiesContent() {
  const [filters, setFilters] = useState({
    city: '',
    property_type: '',
    minPrice: undefined as number | undefined,
    maxPrice: undefined as number | undefined,
    bedrooms: undefined as number | undefined,
    page: 1
  });
  const [showFilters, setShowFilters] = useState(false);

  const { properties, loading, pagination } = useProperties({
    city: filters.city || undefined,
    property_type: filters.property_type || undefined,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    bedrooms: filters.bedrooms,
    page: filters.page,
    limit: 12
  });

  const propertyTypes = [
    { value: '', label: 'Tous types' },
    { value: 'house', label: 'Maison' },
    { value: 'condo', label: 'Condo' },
    { value: 'apartment', label: 'Appartement' },
    { value: 'duplex', label: 'Duplex' },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                ImmoCan
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <Link href="/ai-tools">
                <Button variant="outline">
                  <Search className="h-4 w-4 mr-2" />
                  Recherche IA
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
        {/* Search & Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par ville..."
                className="pl-10"
                value={filters.city}
                onChange={(e) => setFilters(f => ({ ...f, city: e.target.value, page: 1 }))}
              />
            </div>

            <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filtres
            </Button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-white dark:bg-slate-900 rounded-lg border">
              <div className="space-y-2">
                <label className="text-sm font-medium">Type</label>
                <Select
                  value={filters.property_type}
                  onValueChange={(v) => setFilters(f => ({ ...f, property_type: v, page: 1 }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tous types" />
                  </SelectTrigger>
                  <SelectContent>
                    {propertyTypes.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Prix max</label>
                <Input
                  type="number"
                  placeholder="Aucun plafond"
                  value={filters.maxPrice || ''}
                  onChange={(e) => setFilters(f => ({ ...f, maxPrice: e.target.value ? Number(e.target.value) : undefined, page: 1 }))}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Chambres min</label>
                <Select
                  value={filters.bedrooms?.toString() || ''}
                  onValueChange={(v) => setFilters(f => ({ ...f, bedrooms: v ? Number(v) : undefined, page: 1 }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Peu importe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Peu importe</SelectItem>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <SelectItem key={n} value={n.toString()}>{n}+</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-muted-foreground">
            {pagination.total} proprietes trouvees
          </p>
        </div>

        {/* Properties Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[4/3] rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-12">
            <Building2 className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Aucune propriete trouvee</h2>
            <p className="text-muted-foreground mb-4">
              Essayez de modifier vos criteres
            </p>
            <Button onClick={() => setFilters({ city: '', property_type: '', minPrice: undefined, maxPrice: undefined, bedrooms: undefined, page: 1 })}>
              Reinitialiser
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              variant="outline"
              disabled={pagination.page === 1}
              onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                const page = i + 1;
                return (
                  <Button
                    key={page}
                    variant={pagination.page === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilters(f => ({ ...f, page }))}
                  >
                    {page}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              disabled={pagination.page === pagination.pages}
              onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Chargement...</div>}>
      <PropertiesContent />
    </Suspense>
  );
}
