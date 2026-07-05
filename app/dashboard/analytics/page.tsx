'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Building2,
  TrendingUp,
  Users,
  Calendar,
  DollarSign,
  Sparkles,
  Target,
  Clock,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Activity,
} from 'lucide-react';
import { MortgageCalculator } from '@/components/tools/mortgage-calculator';
import { MarketAnalysis } from '@/components/tools/market-analysis';

export default function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const stats = {
    activeListings: 3421,
    activeLeads: 156,
    avgPrice: 525000,
    appointmentsToday: 12,
  };

  const leadsBySource = [
    { source: 'Site web', count: 45 },
    { source: 'Agent IA', count: 38 },
    { source: 'Reference', count: 23 },
    { source: 'Publicite', count: 31 },
  ];

  const leadsByStatus = [
    { status: 'Nouveau', count: 42, color: 'bg-blue-500' },
    { status: 'En cours', count: 67, color: 'bg-amber-500' },
    { status: 'Qualifie', count: 28, color: 'bg-teal-500' },
    { status: 'Converti', count: 19, color: 'bg-green-500' },
  ];

  const recentActivity = [
    { action: 'Nouveau lead: Maison Montreal', time: '2 min', type: 'lead' },
    { action: 'Rendez-vous confirme: Condo Toronto', time: '15 min', type: 'appointment' },
    { action: 'Propriete vendue: Vancouver', time: '1h', type: 'property' },
    { action: 'Nouveau lead: Appartement Quebec', time: '2h', type: 'lead' },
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
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  ImmoCan
                </span>
                <p className="text-xs text-muted-foreground">Analytics IA</p>
              </div>
            </Link>

            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" />
                IA Active
              </Badge>
              <Link href="/dashboard">
                <Button variant="outline">Tableau de bord</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Tableau de bord analytique IA</h1>
          <p className="text-muted-foreground">
            Analyse intelligente de vos donnees immobilieres
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-teal-500" />
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Proprietes actives</p>
                      <p className="text-2xl font-bold">{stats.activeListings.toLocaleString()}</p>
                      <div className="flex items-center text-sm text-green-600">
                        <ArrowUpRight className="h-4 w-4 mr-1" />
                        +12% ce mois
                      </div>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Leads actifs</p>
                      <p className="text-2xl font-bold">{stats.activeLeads}</p>
                      <div className="flex items-center text-sm text-green-600">
                        <ArrowUpRight className="h-4 w-4 mr-1" />
                        +23% ce mois
                      </div>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center">
                      <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Prix moyen</p>
                      <p className="text-2xl font-bold">{stats.avgPrice.toLocaleString('fr-CA')} $</p>
                      <div className="flex items-center text-sm text-green-600">
                        <ArrowUpRight className="h-4 w-4 mr-1" />
                        3.2%
                      </div>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">RDV aujourd&apos;hui</p>
                      <p className="text-2xl font-bold">{stats.appointmentsToday}</p>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 mr-1" />
                        3 ce matin
                      </div>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full max-w-md grid-cols-4">
                <TabsTrigger value="overview">Vue ensemble</TabsTrigger>
                <TabsTrigger value="mortgage">Hypothecaire</TabsTrigger>
                <TabsTrigger value="market">Marche</TabsTrigger>
                <TabsTrigger value="ai">IA Insights</TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                <div className="grid lg:grid-cols-3 gap-6">
                  {/* Leads by Source */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Sources des leads</CardTitle>
                      <CardDescription>Repartition par canal</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {leadsBySource.map((item) => (
                        <div key={item.source} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{item.source}</span>
                            <span className="font-medium">{item.count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full bg-teal-500 rounded-full"
                              style={{ width: `${(item.count / 45) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Leads by Status */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Statut des leads</CardTitle>
                      <CardDescription>Progression entonnoir</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {leadsByStatus.map((item) => (
                          <div key={item.status} className="flex items-center gap-4">
                            <div className="w-full">
                              <div className="flex justify-between text-sm mb-1">
                                <span>{item.status}</span>
                                <span className="font-medium">{item.count}</span>
                              </div>
                              <div className="h-8 rounded-lg bg-muted overflow-hidden">
                                <div
                                  className={`h-full ${item.color}`}
                                  style={{ width: `${(item.count / 67) * 100}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recent Activity */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Activite recente</CardTitle>
                      <CardDescription>Dernieres actions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {recentActivity.map((activity, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                              activity.type === 'lead' ? 'bg-purple-100 text-purple-600' :
                              activity.type === 'appointment' ? 'bg-blue-100 text-blue-600' :
                              'bg-teal-100 text-teal-600'
                            }`}>
                              {activity.type === 'lead' && <Users className="h-4 w-4" />}
                              {activity.type === 'appointment' && <Calendar className="h-4 w-4" />}
                              {activity.type === 'property' && <Building2 className="h-4 w-4" />}
                            </div>
                            <div>
                              <p className="text-sm">{activity.action}</p>
                              <p className="text-xs text-muted-foreground">Il y a {activity.time}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* AI Performance */}
                <Card className="border-purple-200 dark:border-purple-800">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30">
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-purple-500" />
                      Performances de l&apos;agent IA
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="text-center p-4 bg-muted rounded-xl">
                        <p className="text-3xl font-bold text-purple-600">89%</p>
                        <p className="text-sm text-muted-foreground">Taux de qualification</p>
                      </div>
                      <div className="text-center p-4 bg-muted rounded-xl">
                        <p className="text-3xl font-bold text-teal-600">156</p>
                        <p className="text-sm text-muted-foreground">Conversations actives</p>
                      </div>
                      <div className="text-center p-4 bg-muted rounded-xl">
                        <p className="text-3xl font-bold text-green-600">43</p>
                        <p className="text-sm text-muted-foreground">Leads convertis</p>
                      </div>
                      <div className="text-center p-4 bg-muted rounded-xl">
                        <p className="text-3xl font-bold text-blue-600">4.8</p>
                        <p className="text-sm text-muted-foreground">Note satisfaction</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Mortgage Tab */}
              <TabsContent value="mortgage">
                <MortgageCalculator />
              </TabsContent>

              {/* Market Tab */}
              <TabsContent value="market">
                <MarketAnalysis />
              </TabsContent>

              {/* AI Insights Tab */}
              <TabsContent value="ai" className="space-y-6">
                <div className="grid lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-teal-500" />
                        Predictions IA
                      </CardTitle>
                      <CardDescription>Tendances prevues 30 jours</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-4 rounded-xl bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Demande Montreal</span>
                          <Badge className="bg-green-500">Hausse</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          +15% de recherches prevues condos 2 chambres
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Prix Toronto</span>
                          <Badge className="bg-amber-500">Stable</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Consolidation apres 6 mois de hausse
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5 text-purple-500" />
                        Recommandations IA
                      </CardTitle>
                      <CardDescription>Actions suggerees</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {[
                        { action: 'Relancer 12 leads froids', priority: 'high' },
                        { action: 'Augmenter budget Montreal', priority: 'medium' },
                        { action: 'Planifier visites Toronto', priority: 'low' },
                      ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-4 rounded-xl bg-muted">
                          <div className="flex items-center gap-3">
                            <CheckCircle className={`h-5 w-5 ${
                              item.priority === 'high' ? 'text-red-500' :
                              item.priority === 'medium' ? 'text-amber-500' :
                              'text-green-500'
                            }`} />
                            <span className="text-sm">{item.action}</span>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
}
