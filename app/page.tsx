'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PropertyCard } from '@/components/properties/property-card';
import { SearchFilters, PropertyFilters } from '@/components/properties/search-filters';
import { AuthDialog } from '@/components/auth/auth-dialog';
import { useProperties, useInfiniteScroll } from '@/lib/properties/use-properties';
import { useAuth } from '@/lib/auth/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, Search, Sparkles, MapPin, TrendingUp, Shield, ArrowRight, Menu, User, LogOut, LayoutDashboard, Heart, MessageSquare, Bot, Image as ImageIcon } from 'lucide-react';
import { SmartSearch } from '@/components/search/smart-search';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const FEATURED_LOCATIONS = [
  { city: 'Montreal', province: 'QC', image: 'https://images.pexels.com/photos/2001667/pexels-photo-2001667.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { city: 'Toronto', province: 'ON', image: 'https://images.pexels.com/photos/2581547/pexels-photo-2581547.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { city: 'Vancouver', province: 'BC', image: 'https://images.pexels.com/photos/681327/pexels-photo-681327.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { city: 'Ottawa', province: 'ON', image: 'https://images.pexels.com/photos/3001787/pexels-photo-3001787.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { city: 'Quebec', province: 'QC', image: 'https://images.pexels.com/photos/1764442/pexels-photo-1764442.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { city: 'Calgary', province: 'AB', image: 'https://images.pexels.com/photos/164558/pexels-photo-164558.jpeg?auto=compress&cs=tinysrgb&w=600' },
];

const STATISTICS = [
  { icon: Building2, label: 'Proprietes disponibles', value: '15,000+' },
  { icon: TrendingUp, label: 'Ventes realisees', value: '2,500+' },
  { icon: MapPin, label: 'Villes couvertes', value: '120+' },
  { icon: Shield, label: 'Agents certifies', value: '500+' },
];

export default function HomePage() {
  const { user, profile, signOut, loading } = useAuth();
  const [filters, setFilters] = useState<PropertyFilters>({});
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { properties, loading: propertiesLoading, hasMore, loadMore, total } = useProperties({ filters });
  const { properties: featuredProperties, loading: featuredLoading } = useProperties({ featuredOnly: true, pageSize: 6 });

  const sentinelRef = useInfiniteScroll(
    useCallback(() => {
      if (!propertiesLoading && hasMore) {
        loadMore();
      }
    }, [loadMore, propertiesLoading, hasMore]),
    { enabled: true }
  );

  const handleSearch = () => {
    if (searchQuery) {
      setFilters({ ...filters, city: searchQuery });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <span className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  ImmoCan
                </span>
                <p className="text-xs text-muted-foreground -mt-1">Immobilier intelligent</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6">
              <Link href="/properties" className="text-sm font-medium hover:text-primary transition-colors">
                Explorer
              </Link>
              <Link href="/ai-gallery" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                Galerie IA
              </Link>
              <Link href="/properties?transactionType=sale" className="text-sm font-medium hover:text-primary transition-colors">
                A vendre
              </Link>
              <Link href="/properties?transactionType=rent" className="text-sm font-medium hover:text-primary transition-colors">
                Location
              </Link>
              <Link href="/agents" className="text-sm font-medium hover:text-primary transition-colors">
                Agents
              </Link>
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {loading ? (
                <Skeleton className="h-9 w-24" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 hover:bg-muted">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white text-sm font-medium">
                        {profile?.first_name?.[0] || <User className="h-4 w-4" />}
                      </div>
                      <span className="hidden sm:inline font-medium">
                        {profile?.first_name || 'Utilisateur'}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="font-medium">{profile?.first_name} {profile?.last_name}</p>
                      <p className="text-sm text-muted-foreground">{profile?.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="flex items-center gap-2">
                        <LayoutDashboard className="h-4 w-4" />
                        Tableau de bord
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/favorites" className="flex items-center gap-2">
                        <Heart className="h-4 w-4" />
                        Favoris
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/messages" className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Messages
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={signOut} className="text-destructive focus:text-destructive">
                      <LogOut className="h-4 w-4 mr-2" />
                      Deconnexion
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button variant="ghost" onClick={() => setAuthDialogOpen(true)}>
                    Connexion
                  </Button>
                  <Button className="btn-primary hidden sm:flex" onClick={() => setAuthDialogOpen(true)}>
                    S'inscrire
                  </Button>
                </>
              )}

              {/* Mobile menu */}
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800" />
        <div className="absolute top-20 left-10 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="absolute bottom-20 right-10 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />

        <div className="container mx-auto max-w-7xl px-4 md:px-6 relative py-16 md:py-24 lg:py-32">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border mb-6">
              <Bot className="h-4 w-4 text-teal-500" />
              <span className="text-sm font-medium">Agent IA ChatGPT integre</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6">
              Trouvez votre bien immobilier
              <span className="block mt-2 bg-gradient-to-r from-teal-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">
                au Canada
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto">
              Notre assistant IA vous aide a trouver la propriete parfaite parmi des milliers d'annonces.
              Recherchez, comparez et prenez rendez-vous en quelques clics.
            </p>

            <div className="max-w-2xl mx-auto mb-8">
              <SmartSearch
                placeholder="Entrez une ville, un quartier, un type de bien..."
                variant="hero"
                onSearch={(q) => {
                  setSearchQuery(q);
                  setFilters({ ...filters, city: q });
                }}
              />
            </div>

            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {[
                { label: 'Montreal', filter: 'montreal' },
                { label: 'Toronto', filter: 'toronto' },
                { label: 'Vancouver', filter: 'vancouver' },
                { label: 'Maisons', filter: 'propertyType=house' },
                { label: 'Condos', filter: 'propertyType=condo' },
                { label: 'A louer', filter: 'transactionType=rent' },
              ].map((tag) => (
                <Link
                  key={tag.filter}
                  href={`/properties?${tag.filter}`}
                  className="px-4 py-2 rounded-full bg-white dark:bg-slate-800 shadow-sm border hover:border-primary hover:text-primary transition-all"
                >
                  {tag.label}
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-3xl mx-auto">
              {STATISTICS.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-teal-100 dark:bg-teal-900/50 mb-3">
                    <stat.icon className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Locations */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Villes populaires</h2>
            <Link href="/properties" className="text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
              Voir tout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {FEATURED_LOCATIONS.map((location) => (
              <Link
                key={location.city}
                href={`/properties?city=${location.city}&province=${location.province}`}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden shadow-md card-hover"
              >
                <Image
                  src={location.image}
                  alt={location.city}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-white font-semibold text-lg">{location.city}</h3>
                  <p className="text-white/80 text-sm">{location.province}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Proprietes en vedette</h2>
              <p className="text-muted-foreground mt-1">Decouvrez les meilleures opportunites</p>
            </div>
            <Link href="/properties?featured=true" className="text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
              Voir tout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-[4/3] rounded-xl" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* All Properties with Infinite Scroll */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Toutes les proprietes</h2>
            {total > 0 && (
              <p className="text-muted-foreground mt-1">{total.toLocaleString()} proprietes trouvees</p>
            )}
          </div>

          <SearchFilters filters={filters} onFiltersChange={setFilters} totalResults={total} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          {propertiesLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-[4/3] rounded-xl" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          )}

          <div ref={sentinelRef} className="h-20" />

          {!propertiesLoading && properties.length === 0 && (
            <div className="text-center py-16">
              <Building2 className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Aucune propriete trouvee</h3>
              <p className="text-muted-foreground mb-6">Essayez de modifier vos criteres de recherche</p>
              <Button onClick={() => setFilters({})}>Reinitialiser les filtres</Button>
            </div>
          )}
        </div>
      </section>

      {/* AI Assistant CTA */}
      <section className="py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-500 via-cyan-500 to-emerald-500 p-8 md:p-12 lg:p-16">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNLTEwIDEwaDQwdi00MGgtNDB6IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjYSkiLz48L3N2Zz4=')] opacity-30" />

            <div className="relative flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
              <div className="flex-1 text-white">
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-sm font-medium">Assistant IA 24/7</span>
                </div>

                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
                  Votre assistant immobilier intelligent
                </h2>
                <p className="text-lg md:text-xl text-white/90 mb-8 max-w-xl">
                  Notre IA repond a vos questions, trouve les proprietes parfaites selon vos criteres,
                  estime les couts et prend des rendez-vous pour vous. Disponible 24h/24, 7j/7.
                </p>

                <div className="flex flex-wrap gap-4">
                  <Link href="/chatgpt-agent">
                    <Button size="lg" className="bg-white text-teal-600 hover:bg-white/90 shadow-xl">
                      <Sparkles className="h-5 w-5 mr-2" />
                      Agent ChatGPT
                    </Button>
                  </Link>
                  <Link href="/agent-ai">
                    <Button size="lg" variant="outline" className="bg-white/20 border-white text-white hover:bg-white/30">
                      Qualification automatique
                    </Button>
                  </Link>
                  <Link href="/ai-gallery">
                    <Button size="lg" variant="outline" className="bg-white/20 border-white text-white hover:bg-white/30">
                      <ImageIcon className="h-5 w-5 mr-2" />
                      Galerie IA
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="w-full lg:w-96 shrink-0">
                <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                  <div className="bg-teal-50 p-4 border-b">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center">
                        <Sparkles className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">ImmoCan Assistant</p>
                        <p className="text-xs text-green-600">En ligne</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="bg-teal-50 rounded-lg p-3 text-sm">
                      Bonjour! Comment puis-je vous aider a trouver votre bien ideal aujourdhui?
                    </div>
                    <div className="bg-slate-100 rounded-lg p-3 text-sm ml-8">
                      Je cherche une maison 3 chambres a Montreal sous 500k$
                    </div>
                    <div className="bg-teal-50 rounded-lg p-3 text-sm">
                      J'ai trouve 24 proprietes correspondantes! Voici les meilleures options...
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            <div className="col-span-2 lg:col-span-1">
              <Link href="/" className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold">ImmoCan</span>
              </Link>
              <p className="text-slate-400 text-sm">
                La plateforme immobiliere intelligente pour le marche canadien.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Explorer</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/properties" className="hover:text-white transition-colors">Proprietes</Link></li>
                <li><Link href="/properties?transactionType=sale" className="hover:text-white transition-colors">A vendre</Link></li>
                <li><Link href="/properties?transactionType=rent" className="hover:text-white transition-colors">Location</Link></li>
                <li><Link href="/agents" className="hover:text-white transition-colors">Agents</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Regions</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/properties?province=QC" className="hover:text-white transition-colors">Quebec</Link></li>
                <li><Link href="/properties?province=ON" className="hover:text-white transition-colors">Ontario</Link></li>
                <li><Link href="/properties?province=BC" className="hover:text-white transition-colors">Colombie-Britannique</Link></li>
                <li><Link href="/properties?province=AB" className="hover:text-white transition-colors">Alberta</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Entreprise</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/about" className="hover:text-white transition-colors">A propos</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">Confidentialite</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Conditions</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Professionnels</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/pro" className="hover:text-white transition-colors">Espace agent</Link></li>
                <li><Link href="/pro/agencies" className="hover:text-white transition-colors">Agences</Link></li>
                <li><Link href="/pro/pricing" className="hover:text-white transition-colors">Tarifs</Link></li>
                <li><Link href="/pro/resources" className="hover:text-white transition-colors">Ressources</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-400">
              {new Date().getFullYear()} ImmoCan. Tous droits reserves.
            </p>
            <div className="flex gap-6 text-sm text-slate-400">
              <Link href="/privacy" className="hover:text-white transition-colors">Confidentialite</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Conditions</Link>
              <Link href="/cookies" className="hover:text-white transition-colors">Cookies</Link>
            </div>
          </div>
        </div>
      </footer>

      <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </div>
  );
}
