'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, MapPin, Bath, Bed, Square, Building2, Loader2, Share2 } from 'lucide-react';
import { Property, TRANSACTION_TYPES, PROPERTY_TYPES } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

interface PropertyCardProps {
  property: Property;
  onFavorite?: (propertyId: string) => void;
  isFavorite?: boolean;
  lang?: 'fr' | 'en';
}

export function PropertyCard({ property, onFavorite, isFavorite = false, lang = 'fr' }: PropertyCardProps) {
  const [isLiked, setIsLiked] = useState(isFavorite);
  const [isLoading, setIsLoading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const images = property.images || [];
  const primaryImage = images.find(img => img.is_primary) || images[0];
  const transactionLabel = TRANSACTION_TYPES[property.transaction_type];
  const propertyTypeLabel = PROPERTY_TYPES[property.property_type];

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onFavorite) {
      setIsLoading(true);
      await onFavorite(property.id);
      setIsLiked(!isLiked);
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number, transactionType: string) => {
    const formatted = new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
    return transactionType === 'rent' ? `${formatted}/mois` : formatted;
  };

  const timeAgo = formatDistanceToNow(new Date(property.created_at), { addSuffix: true, locale: fr });

  return (
    <Link href={`/properties/${property.id}`}>
      <Card className="group overflow-hidden card-hover h-full border-0 shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={property.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
              <Building2 className="h-16 w-16 text-slate-300" />
            </div>
          )}

          {/* Image navigation dots */}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.slice(0, 5).map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    'h-1.5 w-1.5 rounded-full transition-all',
                    index === currentImageIndex ? 'bg-white w-3' : 'bg-white/50'
                  )}
                />
              ))}
              {images.length > 5 && (
                <span className="text-xs text-white">+{images.length - 5}</span>
              )}
            </div>
          )}

          {/* Status badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            <Badge variant="default" className="bg-teal-500/90 backdrop-blur-sm text-white border-0 shadow-md">
              {lang === 'fr' ? transactionLabel.fr : transactionLabel.en}
            </Badge>
            {property.status === 'pending' && (
              <Badge variant="secondary" className="bg-orange-500/90 backdrop-blur-sm text-white border-0 shadow-md">
                {lang === 'fr' ? 'En attente' : 'Pending'}
              </Badge>
            )}
            {property.is_featured && (
              <Badge variant="secondary" className="bg-yellow-500/90 backdrop-blur-sm text-white border-0 shadow-md">
                {lang === 'fr' ? 'En vedette' : 'Featured'}
              </Badge>
            )}
          </div>

          {/* Action buttons */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <Button
              size="icon"
              variant="secondary"
              className={cn(
                'h-9 w-9 rounded-full backdrop-blur-sm shadow-md transition-all',
                isLiked ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-white/90 hover:bg-white'
              )}
              onClick={handleFavoriteClick}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Heart className={cn('h-4 w-4', isLiked && 'fill-current')} />
              )}
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="h-9 w-9 rounded-full backdrop-blur-sm shadow-md bg-white/90 hover:bg-white"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                // Handle share
              }}
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <CardContent className="p-5">
          <div className="space-y-3">
            {/* Price */}
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-primary">
                {formatPrice(property.price, property.transaction_type)}
              </span>
            </div>

            {/* Title */}
            <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
              {property.title}
            </h3>

            {/* Location */}
            <div className="flex items-center text-muted-foreground text-sm">
              <MapPin className="h-4 w-4 mr-1.5 flex-shrink-0" />
              <span className="line-clamp-1">
                {property.neighborhood ? `${property.neighborhood}, ` : ''}
                {property.city}, {property.province}
              </span>
            </div>

            {/* Features */}
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {property.bedrooms !== null && (
                  <div className="flex items-center gap-1.5">
                    <Bed className="h-4 w-4" />
                    <span>{property.bedrooms} ch.</span>
                  </div>
                )}
                {property.bathrooms !== null && (
                  <div className="flex items-center gap-1.5">
                    <Bath className="h-4 w-4" />
                    <span>{property.bathrooms + property.half_bathrooms / 2} s.d.b.</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Square className="h-4 w-4" />
                  <span>{property.surface_area.toLocaleString('fr-CA')} pi²</span>
                </div>
              </div>
              <Badge variant="outline" className="text-xs font-normal">
                {lang === 'fr' ? propertyTypeLabel.fr : propertyTypeLabel.en}
              </Badge>
            </div>

            {/* Time ago */}
            <p className="text-xs text-muted-foreground">
              Publie {timeAgo}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
