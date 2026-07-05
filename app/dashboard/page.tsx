'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/auth-context';
import { supabase, Appointment, Favorite, ChatSession, Property, Client, Agent } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AuthDialog } from '@/components/auth/auth-dialog';
import { useRouter } from 'next/navigation';
import {
  Building2, Heart, Calendar, MessageSquare, User, Settings, LogOut,
  LayoutDashboard, TrendingUp, Clock, ChevronRight, Sparkles, MapPin, Bed, Bath
} from 'lucide-react';
import { format, isAfter } from 'date-fns';
import { fr } from 'date-fns/locale';
import Image from 'next/image';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/dashboard/favorites', label: 'Favoris', icon: Heart },
  { href: '/dashboard/appointments', label: 'Rendez-vous', icon: Calendar },
  { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { href: '/dashboard/profile', label: 'Mon profil', icon: User },
];

export default function DashboardPage() {
  const { user, profile, client, agent, signOut, loading } = useAuth();
  const router = useRouter();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState({ favoritesCount: 0, appointmentsCount: 0, messagesCount: 0, viewsCount: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      setAuthDialogOpen(true);
    }
  }, [user, loading]);

  useEffect(() => {
    async function fetchDashboardData() {
      if (!user || !profile) return;

      setIsLoading(true);
      try {
        // Fetch favorites
        const { data: favoritesData } = await supabase
          .from('favorites')
          .select(`
            *,
            property:properties(*, images:property_images(*))
          `)
          .eq('client_id', client?.id)
          .order('created_at', { ascending: false })
          .limit(5);

        // Fetch upcoming appointments
        const { data: appointmentsData } = await supabase
          .from('appointments')
          .select(`
            *,
            property:properties(*, images:property_images(*)),
            agent:agents(*, profile:profiles(*))
          `)
          .or(`client_id.eq.${client?.id},agent_id.eq.${agent?.id}`)
          .gte('date_time', new Date().toISOString())
          .order('date_time', { ascending: true })
          .limit(5);

        // Fetch stats
        const { count: favCount } = await supabase
          .from('favorites')
          .select('*', { count: 'exact', head: true })
          .eq('client_id', client?.id);

        const { count: aptCount } = await supabase
          .from('appointments')
          .select('*', { count: 'exact', head: true })
          .or(`client_id.eq.${client?.id},agent_id.eq.${agent?.id}`);

        const { count: msgCount } = await supabase
          .from('chat_sessions')
          .select('*', { count: 'exact', head: true })
          .eq('client_id', client?.id);

        setFavorites((favoritesData as Favorite[]) || []);
        setAppointments((appointmentsData as Appointment[]) || []);
        setStats({
          favoritesCount: favCount || 0,
          appointmentsCount: aptCount || 0,
          messagesCount: msgCount || 0,
          viewsCount: 0,
        });
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, [user, profile, client, agent]);

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Skeleton className="h-64" />
            <div className="md:col-span-3"><Skeleton className="h-64" /></div>
          </div>
        </div>
      </div>
    );
  }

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

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/properties" className="text-sm font-medium hover:text-primary transition-colors">
                Explorer
              </Link>
              <Link href="/assistant" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
                <Sparkles className="h-4 w-4" />
                Assistant IA
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/dashboard/settings">
                  <Settings className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={signOut}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <nav className="sticky top-24 space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = item.href === '/dashboard';
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main content */}
          <div className="space-y-8">
            {/* Welcome header */}
            <div>
              <h1 className="text-3xl font-bold">
                Bonjour, {profile?.first_name || 'Utilisateur'}!
              </h1>
              <p className="text-muted-foreground mt-1">
                Bienvenue sur votre tableau de bord immobilier
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Favoris</p>
                      <p className="text-3xl font-bold">{stats.favoritesCount}</p>
                    </div>
                    <Heart className="h-8 w-8 text-rose-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Rendez-vous</p>
                      <p className="text-3xl font-bold">{stats.appointmentsCount}</p>
                    </div>
                    <Calendar className="h-8 w-8 text-teal-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Messages</p>
                      <p className="text-3xl font-bold">{stats.messagesCount}</p>
                    </div>
                    <MessageSquare className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Vues</p>
                      <p className="text-3xl font-bold">{stats.viewsCount || '--'}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-2 border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50 dark:border-teal-800 dark:from-teal-950/50 dark:to-cyan-950/50">
                <CardContent className="pt-6">
                  <Sparkles className="h-8 w-8 text-teal-500 mb-4" />
                  <h3 className="font-semibold mb-2">Trouver une propriete</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Discutez avec notre IA pour trouver le bien ideal
                  </p>
                  <Button asChild className="btn-primary">
                    <Link href="/assistant">Commencer</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <Calendar className="h-8 w-8 text-teal-500 mb-4" />
                  <h3 className="font-semibold mb-2">Planifier une visite</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Prenez rendez-vous pour visiter un bien
                  </p>
                  <Button variant="outline" asChild>
                    <Link href="/dashboard/appointments">Mes rendez-vous</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <Heart className="h-8 w-8 text-rose-500 mb-4" />
                  <h3 className="font-semibold mb-2">Mes favoris</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Consultez les proprietes sauvegardees
                  </p>
                  <Button variant="outline" asChild>
                    <Link href="/dashboard/favorites">Voir tout</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming appointments */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Prochains rendez-vous</CardTitle>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/dashboard/appointments">
                      Voir tout <ChevronRight className="h-4 w-4 ml-1" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((_) => (
                      <Skeleton key={_} className="h-20" />
                    ))}
                  </div>
                ) : appointments.length > 0 ? (
                  <div className="space-y-4">
                    {appointments.map((apt) => (
                      <div key={apt.id} className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                        <div className="h-16 w-16 relative rounded-lg overflow-hidden bg-muted">
                          {apt.property?.images?.[0] && (
                            <Image
                              src={apt.property.images[0].url}
                              alt={apt.property.title}
                              fill
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{apt.property?.title}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {apt.property?.city}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant={apt.status === 'confirmed' ? 'default' : 'secondary'}>
                            {apt.status === 'confirmed' ? 'Confirme' : 'En attente'}
                          </Badge>
                          <p className="text-sm text-muted-foreground mt-1">
                            {format(new Date(apt.date_time), 'd MMM yyyy', { locale: fr })}
                          </p>
                          <p className="text-sm font-medium">
                            {format(new Date(apt.date_time), 'HH:mm', { locale: fr })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-muted-foreground">Aucun rendez-vous a venir</p>
                    <Button variant="link" asChild>
                      <Link href="/properties">Parcourir les proprietes</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent favorites */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Favoris recents</CardTitle>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/dashboard/favorites">
                      Voir tout <ChevronRight className="h-4 w-4 ml-1" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map((_) => (
                      <Skeleton key={_} className="h-24" />
                    ))}
                  </div>
                ) : favorites.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {favorites.map((fav) => (
                      <Link
                        key={fav.id}
                        href={`/properties/${fav.property_id}`}
                        className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                      >
                        <div className="h-20 w-20 relative rounded-lg overflow-hidden bg-muted shrink-0">
                          {fav.property?.images?.[0] && (
                            <Image
                              src={fav.property.images[0].url}
                              alt={fav.property?.title || ''}
                              fill
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{fav.property?.title}</p>
                          <p className="text-sm text-muted-foreground">{fav.property?.city}</p>
                          <div className="flex items-center gap-3 mt-2">
                            {fav.property?.bedrooms && (
                              <span className="text-xs flex items-center gap-1">
                                <Bed className="h-3 w-3" /> {fav.property.bedrooms}
                              </span>
                            )}
                            {fav.property?.bathrooms && (
                              <span className="text-xs flex items-center gap-1">
                                <Bath className="h-3 w-3" /> {fav.property.bathrooms}
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-sm font-semibold text-primary whitespace-nowrap">
                          {fav.property?.price?.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 })}
                        </p>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Heart className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-muted-foreground">Aucun favori pour le moment</p>
                    <Button variant="link" asChild>
                      <Link href="/properties">Decouvrir des proprietes</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Mobile navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t">
        <div className="flex items-center justify-around py-2">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const isActive = item.href === '/dashboard';
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-3 py-2 ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-xs">{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <AuthDialog open={authDialogOpen} onOpenChange={(open) => {
        setAuthDialogOpen(open);
        if (!open && !user) {
          router.push('/');
        }
      }} />
    </div>
  );
}
