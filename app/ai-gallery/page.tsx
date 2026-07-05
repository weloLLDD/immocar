'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Send,
  MapPin,
  Bed,
  Bath,
  Square,
  Home,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Heart,
  Search,
  Loader2,
  MessageSquare,
  Image as ImageIcon,
  RefreshCw
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  properties?: Property[];
  timestamp: Date;
}

interface Property {
  _id: string;
  title: string;
  description: string;
  price: number;
  property_type: string;
  bedrooms: number;
  bathrooms: number;
  surface_area: number;
  city: string;
  image: string;
  images: string[];
  features: {
    garage?: boolean;
    pool?: boolean;
    basement?: boolean;
    air_conditioning?: boolean;
  };
  year_built: number;
}

const QUICK_PROMPTS = [
  { label: 'Maisons modernes', prompt: 'Montre-moi des maisons modernes' },
  { label: 'Condos luxe', prompt: 'Je cherche des condos de luxe' },
  { label: 'Interieurs', prompt: 'Montre-moi des interieurs de qualite' },
  { label: 'Piscines', prompt: 'Proprietes avec piscine' },
  { label: 'Cuisines', prompt: 'Cuisines modernes' },
  { label: 'Chambres', prompt: 'Chambres principales' },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

function PropertyCarousel({ properties }: { properties: Property[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const nextSlide = () => {
    setDirection(1);
    setCurrentIndex((i) => (i + 1) % properties.length);
  };

  const prevSlide = () => {
    setDirection(-1);
    setCurrentIndex((i) => (i - 1 + properties.length) % properties.length);
  };

  const currentProperty = properties[currentIndex];

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  return (
    <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl overflow-hidden">
      {/* Main Image */}
      <div className="relative aspect-[16/10] w-full">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 }
            }}
            className="absolute inset-0"
          >
            <Image
              src={currentProperty.image}
              alt={currentProperty.title}
              fill
              className="object-cover"
              priority
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white backdrop-blur-sm z-10"
          onClick={prevSlide}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white backdrop-blur-sm z-10"
          onClick={nextSlide}
        >
          <ChevronRight className="h-6 w-6" />
        </Button>

        {/* Dots indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {properties.map((_, idx) => (
            <button
              key={idx}
              className={`h-2 rounded-full transition-all ${
                idx === currentIndex ? 'w-6 bg-white' : 'w-2 bg-white/50'
              }`}
              onClick={() => {
                setDirection(idx > currentIndex ? 1 : -1);
                setCurrentIndex(idx);
              }}
            />
          ))}
        </div>
      </div>

      {/* Property Info Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-10">
        <motion.div
          key={currentProperty._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-teal-500 text-white">
              {currentProperty.property_type}
            </Badge>
            <Badge variant="outline" className="border-white/50 text-white">
              <MapPin className="h-3 w-3 mr-1" />
              {currentProperty.city}
            </Badge>
          </div>
          <h3 className="text-2xl font-bold mb-2">{currentProperty.title}</h3>
          <p className="text-3xl font-bold text-teal-400 mb-4">
            {formatPrice(currentProperty.price)}
          </p>
          <div className="flex items-center gap-6 text-sm">
            <span className="flex items-center gap-1">
              <Bed className="h-4 w-4" />
              {currentProperty.bedrooms} ch.
            </span>
            <span className="flex items-center gap-1">
              <Bath className="h-4 w-4" />
              {currentProperty.bathrooms} s.b.
            </span>
            <span className="flex items-center gap-1">
              <Square className="h-4 w-4" />
              {currentProperty.surface_area.toLocaleString()} pi2
            </span>
          </div>
        </motion.div>
      </div>

      {/* Heart button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white backdrop-blur-sm z-10"
      >
        <Heart className="h-5 w-5" />
      </Button>
    </div>
  );
}

function ThumbnailStrip({ properties, currentIndex, onSelect }: { properties: Property[]; currentIndex: number; onSelect: (idx: number) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 pt-4">
      {properties.map((prop, idx) => (
        <button
          key={prop._id}
          className={`relative w-24 h-16 rounded-lg overflow-hidden flex-shrink-0 transition-all ${
            idx === currentIndex ? 'ring-2 ring-teal-500' : 'opacity-70 hover:opacity-100'
          }`}
          onClick={() => onSelect(idx)}
        >
          <Image
            src={prop.image}
            alt={prop.title}
            fill
            className="object-cover"
          />
        </button>
      ))}
    </div>
  );
}

function PropertyCard({ property }: { property: Property }) {
  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group">
      <div className="relative aspect-[4/3]">
        <Image
          src={property.image}
          alt={property.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <Badge className="absolute top-3 left-3 bg-teal-500">
          {property.property_type}
        </Badge>
      </div>
      <CardContent className="p-4">
        <div className="flex items-center gap-1 text-muted-foreground text-sm mb-2">
          <MapPin className="h-3 w-3" />
          <span>{property.city}</span>
        </div>
        <h3 className="font-semibold mb-2 line-clamp-2">{property.title}</h3>
        <p className="text-xl font-bold text-primary mb-3">
          {formatPrice(property.price)}
        </p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Bed className="h-3 w-3" />
            {property.bedrooms}
          </span>
          <span className="flex items-center gap-1">
            <Bath className="h-3 w-3" />
            {property.bathrooms}
          </span>
          <span className="flex items-center gap-1">
            <Square className="h-3 w-3" />
            {property.surface_area.toLocaleString()} pi2
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AIPropertyGalleryPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Bonjour! Je suis votre agent IA immobilier. Dites-moi ce que vous cherchez et je vous montrerai des proprietes avec images en temps reel.",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentProperties, setCurrentProperties] = useState<Property[]>([]);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text) return;

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai-properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences: text, count: 8 }),
      });

      const result = await response.json();

      if (result.success) {
        const properties = result.data as Property[];
        setCurrentProperties(properties);
        setCarouselIndex(0);

        const typeLabel = result.type === 'house' ? 'maisons' : result.type === 'condo' ? 'condos' : result.type;
        const assistantMessage: Message = {
          id: `assistant_${Date.now()}`,
          role: 'assistant',
          content: `Voici ${properties.length} ${typeLabel} correspondant a votre recherche. Faites defiler les images pour explorer!`,
          properties,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async (type: string = 'house') => {
    setLoading(true);
    try {
      const response = await fetch(`/api/ai-properties?type=${type}&count=8`);
      const result = await response.json();

      if (result.success) {
        setCurrentProperties(result.data);
        setCarouselIndex(0);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50">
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
                  ImmoCan AI Gallery
                </span>
                <p className="text-xs text-muted-foreground">Agent IA Immobilier</p>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              <Link href="/properties">
                <Button variant="outline">
                  <Search className="h-4 w-4 mr-2" />
                  Rechercher
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left: Image Carousel */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">Galerie IA</h1>
                <p className="text-muted-foreground">
                  Images generees par l'agent IA en temps reel
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => handleRefresh('house')}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Actualiser
              </Button>
            </div>

            {currentProperties.length > 0 ? (
              <>
                <PropertyCarousel properties={currentProperties} />
                <ThumbnailStrip
                  properties={currentProperties}
                  currentIndex={carouselIndex}
                  onSelect={setCarouselIndex}
                />
              </>
            ) : (
              <Card className="aspect-[16/10] flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium">Galerie vide</p>
                  <p className="text-sm">Demandez a l'agent IA de voir des proprietes</p>
                </div>
              </Card>
            )}

            {/* Quick prompts */}
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((qp) => (
                <Button
                  key={qp.label}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSend(qp.prompt)}
                  className="text-xs"
                >
                  {qp.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Right: Chat Interface */}
          <div className="flex flex-col">
            <Card className="flex-1 flex flex-col h-[calc(100vh-240px)]">
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  Agent IA Immobilier
                </CardTitle>
              </CardHeader>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                          message.role === 'user'
                            ? 'bg-teal-600 text-white rounded-br-md'
                            : 'bg-muted rounded-bl-md'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <p className="text-xs opacity-60 mt-1">
                          {formatDistanceToNow(message.timestamp, { addSuffix: true, locale: fr })}
                        </p>
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-sm text-muted-foreground">Recherche en cours...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className="p-4 border-t">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex gap-2"
                >
                  <Input
                    placeholder="Decrivez la propriete recherchee..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1"
                    disabled={loading}
                  />
                  <Button type="submit" disabled={loading || !input.trim()}>
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        </div>

        {/* All Properties Grid */}
        {messages.filter(m => m.properties && m.properties.length > 0).length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Proprietes suggerees</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {messages
                .filter(m => m.properties && m.properties.length > 0)
                .flatMap(m => m.properties!)
                .slice(0, 8)
                .map((prop, idx) => (
                  <motion.div
                    key={prop._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <PropertyCard property={prop} />
                  </motion.div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
