'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  TrendingUp,
  TrendingDown,
  MapPin,
  Building2,
  DollarSign,
  BarChart3,
  PieChart,
  Sparkles,
  Loader2,
  Calendar,
  Home,
} from 'lucide-react';
import { useAIAssistant } from '@/lib/ai/use-ai-assistant';

export function MarketAnalysis() {
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);

  const { analyzeMarket, loading } = useAIAssistant();

  const handleAnalyze = useCallback(async () => {
    const result = await analyzeMarket({
      city,
      property_type: propertyType || undefined,
      timeframe: '3 mois',
    });
    if (result) {
      setAnalysis(result);
    }
  }, [analyzeMarket, city, propertyType]);

  const popularCities = [
    'Montreal', 'Toronto', 'Vancouver', 'Ottawa',
    'Calgary', 'Edmonton', 'Quebec', 'Winnipeg',
  ];

  return (
    <div className="space-y-6">
      {/* Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-teal-500" />
            Analyse du Marche Immobilier
          </CardTitle>
          <CardDescription>
            Obtenez une analyse IA du marche immobilier canadien
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Ville</Label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger>
                  <SelectValue placeholder="Selectionnez une ville" />
                </SelectTrigger>
                <SelectContent>
                  {popularCities.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Ou entrez une ville:</p>
              <Input
                placeholder="Autre ville..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Type de propriete</Label>
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les types</SelectItem>
                  <SelectItem value="house">Maison</SelectItem>
                  <SelectItem value="condo">Condo</SelectItem>
                  <SelectItem value="apartment">Appartement</SelectItem>
                  <SelectItem value="duplex">Duplex</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            className="w-full btn-primary"
            onClick={handleAnalyze}
            disabled={loading || !city}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            Analyser le marche
          </Button>
        </CardContent>
      </Card>

      {/* Analysis Result */}
      {analysis && (
        <Card className="border-teal-200 dark:border-teal-800">
          <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-950/30 dark:to-cyan-950/30">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-teal-500" />
              Analyse du marche {city && `- ${city}`}
            </CardTitle>
            <CardDescription>
              Generee par IA • {new Date().toLocaleDateString('fr-CA')}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <div className="whitespace-pre-wrap">{analysis}</div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats Placeholder */}
      {!analysis && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: MapPin, label: 'Villes analysees', value: '120+' },
            { icon: Building2, label: 'Proprietes', value: '15,000+' },
            { icon: TrendingUp, label: 'Tendance', value: 'Hausse' },
            { icon: DollarSign, label: 'Prix moyen', value: '525k$' },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center">
                    <stat.icon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
