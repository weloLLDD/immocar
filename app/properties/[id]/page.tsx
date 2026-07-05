'use client';

import { useState, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useProperty } from '@/lib/mongodb/hooks';
import { useCreateAppointment } from '@/lib/mongodb/hooks';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  Building2, MapPin, Bed, Bath, Square, Heart, Calendar, Phone, Share2, ArrowLeft,
  ChevronLeft, ChevronRight, Clock, DollarSign, Home, Warehouse, Car, TreePalm, Thermometer,
  Check, MessageSquare, Sparkles, Printer, Star, Camera, Play, User
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

function formatPrice(price: number, transactionType: string) {
  const formatted = new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
  return transactionType === 'rent' ? `${formatted}/mois` : formatted;
}

function PropertyDetailView({ property }: { property: any }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [appointmentDialogOpen, setAppointmentDialogOpen] = useState(false);
  const [appointmentData, setAppointmentData] = useState({ date: '', time: '', notes: '' });
  const router = useRouter();
  const { createAppointment, loading: appointmentLoading } = useCreateAppointment();

  const images = property.images || [];
  const primaryImage = images[0] || null;

  const handleFavoriteToggle = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? 'Retire des favoris' : 'Ajoute aux favoris');
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: property.title,
        text: `Decouvrez cette propriete: ${property.title}`,
        url: window.location.href,
      });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Lien copie!');
    }
  };

  const handleAppointment = async () => {
    const result = await createAppointment({
      client_name: 'Client',
      client_email: 'client@example.com',
      property_id: property._id,
      date: appointmentData.date,
      time_slot: appointmentData.time,
      notes: appointmentData.notes
    });

    if (result) {
      toast.success('Demande de visite envoyee!');
      setAppointmentDialogOpen(false);
    }
  };

  const timeAgo = formatDistanceToNow(new Date(property.created_at), { addSuffix: true, locale: fr });

  return (
    <div className="min-h-screen bg-background">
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

            <Button variant="ghost" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
        {/* Image Gallery */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-muted cursor-pointer group" onClick={() => setIsImageOpen(true)}>
            {primaryImage ? (
              <Image
                src={primaryImage}
                alt={property.title}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Building2 className="h-24 w-24 text-muted-foreground/30" />
              </div>
            )}
            <div className="absolute bottom-4 left-4 bg-black/60 text-white px-3 py-1.5 rounded-full text-sm backdrop-blur-sm">
              <Camera className="inline h-4 w-4 mr-1.5" />
              {images.length} photos
            </div>
          </div>

          <div className="hidden lg:grid grid-cols-2 gap-2">
            {images.slice(1, 5).map((image: string, index: number) => (
              <div
                key={index}
                className="relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => {
                  setCurrentImageIndex(index + 1);
                  setIsImageOpen(true);
                }}
              >
                <Image src={image} alt={property.title} fill className="object-cover" />
                {index === 3 && images.length > 5 && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">+{images.length - 4}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Property Info */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <Badge className="bg-teal-500">
                  {property.transaction_type === 'sale' ? 'A vendre' : 'A louer'}
                </Badge>
                <Badge variant="outline">{property.property_type}</Badge>
              </div>

              <h1 className="text-3xl md:text-4xl font-bold mb-2">{property.title}</h1>

              <div className="flex items-center gap-2 text-muted-foreground mb-4">
                <MapPin className="h-4 w-4" />
                <span>
                  {property.neighborhood ? `${property.neighborhood}, ` : ''}
                  {property.city}, {property.province}
                </span>
              </div>

              <p className="text-sm text-muted-foreground">Publie {timeAgo}</p>
            </div>

            <div className="flex items-center justify-between border-b pb-6">
              <div>
                <p className="text-4xl font-bold text-primary">{formatPrice(property.price, property.transaction_type)}</p>
                {property.surface_area && (
                  <p className="text-sm text-muted-foreground mt-1">
                    ~{Math.round(property.price / property.surface_area)}$ / pi2
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={handleFavoriteToggle}>
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                </Button>
                <Button variant="outline" size="icon" onClick={handleShare}>
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {property.bedrooms && (
                <div className="p-4 rounded-xl bg-muted/50">
                  <Bed className="h-5 w-5 text-teal-500 mb-2" />
                  <p className="text-2xl font-semibold">{property.bedrooms}</p>
                  <p className="text-sm text-muted-foreground">Chambres</p>
                </div>
              )}
              {property.bathrooms && (
                <div className="p-4 rounded-xl bg-muted/50">
                  <Bath className="h-5 w-5 text-teal-500 mb-2" />
                  <p className="text-2xl font-semibold">{property.bathrooms}</p>
                  <p className="text-sm text-muted-foreground">Salles de bain</p>
                </div>
              )}
              {property.surface_area && (
                <div className="p-4 rounded-xl bg-muted/50">
                  <Square className="h-5 w-5 text-teal-500 mb-2" />
                  <p className="text-2xl font-semibold">{property.surface_area.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Pi2</p>
                </div>
              )}
              <div className="p-4 rounded-xl bg-muted/50">
                <Car className="h-5 w-5 text-teal-500 mb-2" />
                <p className="text-2xl font-semibold">{property.features?.garage ? 1 : 0}</p>
                <p className="text-sm text-muted-foreground">Garage</p>
              </div>
            </div>

            <Tabs defaultValue="description" className="w-full">
              <TabsList>
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="features">Caracteristiques</TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-4">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="whitespace-pre-wrap">{property.description}</p>
                </div>
              </TabsContent>

              <TabsContent value="features" className="mt-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {property.features?.garage && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Check className="h-4 w-4 text-teal-500" />
                      <span className="text-sm">Garage</span>
                    </div>
                  )}
                  {property.features?.pool && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Check className="h-4 w-4 text-teal-500" />
                      <span className="text-sm">Piscine</span>
                    </div>
                  )}
                  {property.features?.basement && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Check className="h-4 w-4 text-teal-500" />
                      <span className="text-sm">Sous-sol</span>
                    </div>
                  )}
                  {property.features?.air_conditioning && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Check className="h-4 w-4 text-teal-500" />
                      <span className="text-sm">Climatisation</span>
                    </div>
                  )}
                  {property.lot_size && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <span className="text-sm">Terrain: {property.lot_size.toLocaleString()} pi2</span>
                    </div>
                  )}
                  {property.year_built && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <span className="text-sm">Annee: {property.year_built}</span>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            {/* Agent card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Votre agent</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white text-xl font-semibold">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold">
                      {property.agent_id?.first_name || 'Agent'} {property.agent_id?.last_name || 'ImmoCan'}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm">{property.agent_id?.rating?.toFixed(1) || '5.0'}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button className="w-full btn-primary" onClick={() => setAppointmentDialogOpen(true)}>
                    <Calendar className="h-4 w-4 mr-2" />
                    Planifier une visite
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/chatgpt-agent">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Poser une question IA
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Price calculator */}
            <Card className="border-2 border-teal-200 dark:border-teal-800 bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950/50 dark:to-cyan-950/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-teal-500" />
                  Estimation hypothecaire
                </CardTitle>
                <CardDescription>Calcul mensuel aprox.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-3xl font-bold text-teal-600">
                      {formatPrice(Math.round(property.price * 0.004), 'rent').replace('/mois', '')}
                    </p>
                    <p className="text-sm text-muted-foreground">par mois (estim.)</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    *Estimation basee sur un taux de 5% et une mise de fond de 20%
                  </p>
                  <Link href="/ai-tools">
                    <Button variant="outline" className="w-full">
                      Calculer exactement
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Image lightbox */}
      <Dialog open={isImageOpen} onOpenChange={setIsImageOpen}>
        <DialogContent className="max-w-6xl w-full h-[90vh] p-0">
          <div className="relative h-full bg-black flex items-center justify-center">
            {images[currentImageIndex] && (
              <Image
                src={images[currentImageIndex]}
                alt={property.title}
                fill
                className="object-contain"
              />
            )}
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white"
              onClick={() => setCurrentImageIndex((i) => (i - 1 + images.length) % images.length)}
            >
              <ChevronLeft className="h-8 w-8" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white"
              onClick={() => setCurrentImageIndex((i) => (i + 1) % images.length)}
            >
              <ChevronRight className="h-8 w-8" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Appointment dialog */}
      <Dialog open={appointmentDialogOpen} onOpenChange={setAppointmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Planifier une visite</DialogTitle>
            <DialogDescription>
              Choisissez une date et heure pour visiter cette propriete.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Date souhaitee</Label>
              <Input
                type="date"
                value={appointmentData.date}
                onChange={(e) => setAppointmentData(d => ({ ...d, date: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Heure</Label>
              <Select
                value={appointmentData.time}
                onValueChange={(v) => setAppointmentData(d => ({ ...d, time: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une heure" />
                </SelectTrigger>
                <SelectContent>
                  {['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((time) => (
                    <SelectItem key={time} value={time}>{time}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Vos questions (optionnel)</Label>
              <Textarea
                placeholder="Avez-vous des questions pour l'agent?"
                value={appointmentData.notes}
                onChange={(e) => setAppointmentData(d => ({ ...d, notes: e.target.value }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAppointmentDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              className="btn-primary"
              onClick={handleAppointment}
              disabled={appointmentLoading || !appointmentData.date || !appointmentData.time}
            >
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PropertyPageContent() {
  const params = useParams();
  const { property, loading, error } = useProperty(params.id as string);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b">
          <div className="container mx-auto max-w-7xl px-4 md:px-6">
            <div className="h-16 flex items-center">
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </header>
        <main className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
          <div className="grid lg:grid-cols-2 gap-6">
            <Skeleton className="aspect-[4/3] rounded-xl" />
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Building2 className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Propriete non trouvee</h1>
          <Link href="/properties">
            <Button>Voir les proprietes</Button>
          </Link>
        </div>
      </div>
    );
  }

  return <PropertyDetailView property={property} />;
}

export default function PropertyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Chargement...</div>}>
      <PropertyPageContent />
    </Suspense>
  );
}
