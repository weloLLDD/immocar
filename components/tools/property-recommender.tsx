'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Sparkles,
  Loader2,
  Home,
  MapPin,
  DollarSign,
  Bed,
  Bath,
  Building2,
  Star,
  TrendingUp,
} from 'lucide-react';
import { useAIAssistant } from '@/lib/ai/use-ai-assistant';
import Link from 'next/link';

interface PropertyRecommendationsProps {
  prefilled?: {
    city?: string;
    budget_max?: number;
    property_type?: string;
  };
}

export function PropertyRecommendations({ prefilled }: PropertyRecommendationsProps) {
  const [preferences, setPreferences] = useState({
    budget_min: prefilled?.budget_max ? prefilled.budget_max * 0.8 : undefined,
    budget_max: prefilled?.budget_max,
    city: prefilled?.city || '',
    property_type: prefilled?.property_type || '',
    bedrooms: undefined as number | undefined,
    bathrooms: undefined as number | undefined,
    features: [] as string[],
  });
  const [recommendations, setRecommendations] = useState<string | null>(null);

  const { getRecommendations, loading } = useAIAssistant();

  const featureOptions = [
    { id: 'garage', label: 'Garage' },
    { id: 'pool', label: 'Piscine' },
    { id: 'basement', label: 'Sous-sol' },
    { id: 'ac', label: 'Climatisation' },
    { id: 'garden', label: 'Jardin' },
    { id: 'renovated', label: 'Renove' },
  ];

  const handleFeatureChange = (featureId: string, checked: boolean) => {
    setPreferences(prev => ({
      ...prev,
      features: checked
        ? [...prev.features, featureId]
        : prev.features.filter(f => f !== featureId)
    }));
  };

  const handleGetRecommendations = useCallback(async () => {
    const result = await getRecommendations(preferences);
    if (result) {
      setRecommendations(result);
    }
  }, [getRecommendations, preferences]);

  return (
    <div className="space-y-6">
      {/* Preferences Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            Trouvez la propriete parfaite avec l'IA
          </CardTitle>
          <CardDescription>
            Decrivez vos criteres et l'IA vous recommandera les meilleures options
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Budget */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Budget minimum</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="0"
                  className="pl-10"
                  value={preferences.budget_min || ''}
                  onChange={(e) => setPreferences(p => ({ ...p, budget_min: e.target.value ? Number(e.target.value) : undefined }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Budget maximum</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Aucun plafond"
                  className="pl-10"
                  value={preferences.budget_max || ''}
                  onChange={(e) => setPreferences(p => ({ ...p, budget_max: e.target.value ? Number(e.target.value) : undefined }))}
                />
              </div>
            </div>
          </div>

          {/* Location & Type */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Ville</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Montreal, Toronto, Vancouver..."
                  className="pl-10"
                  value={preferences.city}
                  onChange={(e) => setPreferences(p => ({ ...p, city: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Type de propriete</Label>
              <Select
                value={preferences.property_type}
                onValueChange={(v) => setPreferences(p => ({ ...p, property_type: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous</SelectItem>
                  <SelectItem value="house">Maison</SelectItem>
                  <SelectItem value="condo">Condo</SelectItem>
                  <SelectItem value="apartment">Appartement</SelectItem>
                  <SelectItem value="duplex">Duplex</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Rooms */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Chambres minimum</Label>
              <Select
                value={preferences.bedrooms?.toString() || ''}
                onValueChange={(v) => setPreferences(p => ({ ...p, bedrooms: v ? Number(v) : undefined }))}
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
            <div className="space-y-2">
              <Label>Salles de bain minimum</Label>
              <Select
                value={preferences.bathrooms?.toString() || ''}
                onValueChange={(v) => setPreferences(p => ({ ...p, bathrooms: v ? Number(v) : undefined }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Peu importe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Peu importe</SelectItem>
                  {[1, 2, 3, 4].map((n) => (
                    <SelectItem key={n} value={n.toString()}>{n}+</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-3">
            <Label>Caracteristiques souhaitees</Label>
            <div className="flex flex-wrap gap-4">
              {featureOptions.map((feature) => (
                <label key={feature.id} className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={preferences.features.includes(feature.id)}
                    onCheckedChange={(checked) => handleFeatureChange(feature.id, checked as boolean)}
                  />
                  <span className="text-sm">{feature.label}</span>
                </label>
              ))}
            </div>
          </div>

          <Button
            className="w-full btn-primary"
            onClick={handleGetRecommendations}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            Obtenir des recommandations IA
          </Button>
        </CardContent>
      </Card>

      {/* Recommendations Result */}
      {recommendations && (
        <Card className="border-purple-200 dark:border-purple-800">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30">
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-purple-500" />
              Proprietes recommandees par l'IA
            </CardTitle>
            <CardDescription>
              Selectionnees specialement pour vous selon vos criteres
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <div className="whitespace-pre-wrap">{recommendations}</div>
            </div>
            <div className="mt-6 flex gap-3">
              <Link href="/properties">
                <Button variant="outline">
                  Voir toutes les proprietes
                </Button>
              </Link>
              <Link href="/chatgpt-agent">
                <Button className="btn-primary">
                  <Sparkles className="h-4 w-4 mr-2" />
                  En savoir plus avec l'agent IA
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
