'use client';

import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Building2,
  Sparkles,
  Calculator,
  TrendingUp,
  Calendar,
  Star,
  Bot,
  ArrowLeft,
} from 'lucide-react';
import { PropertyRecommendations } from '@/components/tools/property-recommender';
import { MortgageCalculator } from '@/components/tools/mortgage-calculator';
import { MarketAnalysis } from '@/components/tools/market-analysis';

export default function AIToolsPage() {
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
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  ImmoCan
                </span>
                <Bot className="h-5 w-5 text-purple-500" />
              </div>
            </Link>

            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
        {/* Hero */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-purple-100 dark:bg-purple-900/50 px-4 py-2 rounded-full mb-4">
            <Sparkles className="h-4 w-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
              Propulse par ChatGPT
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Outils immobiliers intelligents
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Utilisez la puissance de l'IA pour trouver, analyser et financer votre propriete ideale
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Star, title: 'Recommandations', desc: 'Suggestions personnalisees', color: 'purple' },
            { icon: Calculator, title: 'Hypothecaire', desc: 'Calcul avec conseil IA', color: 'teal' },
            { icon: TrendingUp, title: 'Analyse marche', desc: 'Tendances et insights', color: 'green' },
            { icon: Calendar, title: 'Rendez-vous', desc: 'Planification intelligente', color: 'blue' },
          ].map((tool) => (
            <Card key={tool.title} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="pt-6">
                <div className={`h-12 w-12 rounded-xl bg-${tool.color}-100 dark:bg-${tool.color}-900/50 flex items-center justify-center mb-4`}>
                  <tool.icon className={`h-6 w-6 text-${tool.color}-600 dark:text-${tool.color}-400`} />
                </div>
                <h3 className="font-semibold">{tool.title}</h3>
                <p className="text-sm text-muted-foreground">{tool.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="recommend" className="space-y-6">
          <TabsList className="grid w-full max-w-lg grid-cols-3">
            <TabsTrigger value="recommend">
              <Star className="h-4 w-4 mr-2" />
              Recommander
            </TabsTrigger>
            <TabsTrigger value="mortgage">
              <Calculator className="h-4 w-4 mr-2" />
              Hypothecaire
            </TabsTrigger>
            <TabsTrigger value="market">
              <TrendingUp className="h-4 w-4 mr-2" />
              Marche
            </TabsTrigger>
          </TabsList>

          <TabsContent value="recommend">
            <PropertyRecommendations />
          </TabsContent>

          <TabsContent value="mortgage">
            <MortgageCalculator />
          </TabsContent>

          <TabsContent value="market">
            <MarketAnalysis />
          </TabsContent>
        </Tabs>

        {/* CTA */}
        <Card className="mt-12 bg-gradient-to-r from-teal-500 to-cyan-600 text-white">
          <CardContent className="py-8 text-center">
            <Bot className="h-12 w-12 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl font-bold mb-2">Besoin d'aide personnalisee?</h2>
            <p className="mb-6 opacity-90">
              Notre agent IA ChatGPT est disponible 24/7 pour repondre a toutes vos questions
            </p>
            <Link href="/chatgpt-agent">
              <Button size="lg" className="bg-white text-teal-600 hover:bg-white/90">
                <Sparkles className="h-5 w-5 mr-2" />
                Discuter avec l'agent IA
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
