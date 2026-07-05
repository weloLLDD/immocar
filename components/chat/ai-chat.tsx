'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sparkles, Send, User, Building2, MapPin, DollarSign, Bed, Bath, Calendar, Clock, Loader2, ArrowRight, Phone, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Property } from '@/lib/supabase/client';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  properties?: Property[];
  actions?: ChatAction[];
  timestamp: Date;
}

interface ChatAction {
  type: 'property_search' | 'schedule_visit' | 'request_info' | 'offer';
  label: string;
  data?: Record<string, unknown>;
}

const QUICK_ACTIONS = [
  { label: 'Je cherche une maison a Montreal', query: 'Je cherche une maison a Montreal' },
  { label: 'Budget sous 400 000$', query: 'Je veux un bien sous 400 000$' },
  { label: 'Condo 2 chambres Montreal', query: 'Condo 2 chambres a Montreal' },
  { label: 'Estimer un prix', query: 'Comment estimer le prix de mon bien?' },
];

const AI_RESPONSES: Record<string, { content: string; type?: 'properties' }> = {
  default: {
    content: "Bonjour! Je suis votre assistant immobilier intelligent. Je peux vous aider a:\n\n- Rechercher des proprietes selon vos criteres\n- Estimer les couts (hypothèque, taxes, frais de notaire)\n- Expliquer les procedures d'achat ou de location\n- Prendre un rendez-vous avec un agent\n\nComment puis-je vous aider?",
  },
  'maison': {
    content: "Je peux certainement vous aider a trouver une maison! Pour affiner ma recherche, pouvez-vous me preciser:\n\n1. **Ville ou region preferee**\n2. **Budget** (prix minimum et maximum)\n3. **Nombre de chambres**\n4. **Caracteristiques importantes** (garage, piscine, jardin, etc.)",
  },
  'condo': {
    content: "Les condos sont un excellent choix! Pour vous proposer les meilleures options, j'aimerais savoir:\n\n1. **Ville souhaitée**\n2. **Budget total**\n3. **Nombre de chambres**\n4. **Etage prefere** ou autres criteres (terrasse, vue, gym?)",
  },
  'budget': {
    content: "Excellente question! Avec votre budget, voici ce que je recommande de prendre en compte:\n\n**Frais supplementaires a considerer:**\n- Inspection: ~500-800$\n- Frais de notaire: 1-2% du prix\n- Taxe de bienvenue: variable selon la ville\n- Mise de fond: minimum 5% (15% pour >500 000$)\n\nSouhaitez-vous que je calcule une estimation precise pour un bien specifique?",
  },
  'montreal': {
    content: "Montreal est une excellente ville pour l'immobilier! Les quartiers populaires incluent:\n\n**Plateau-Mont-Royal** - Quartier bohemien, prix moyen ~650 000$\n**Outremont** - Residentiel familial, prix moyen ~1.2M$\n**Rosemont** - En essor, bonne valeur, ~500 000$\n**Verdun** - Revitalise, accessible, ~450 000$\n**Angrignon** - Familial abordable, ~400 000$\n\nQuel quartier vous interesse? Je peux vous montrer des proprietes disponibles.",
    type: 'properties',
  },
  'rdv': {
    content: "Je serais ravi de vous aider a prendre rendez-vous avec un de nos agents certifies!\n\nPour planifier une visite, j'ai besoin de:\n1. **La propriete** qui vous interesse\n2. **Vos disponibilites** (dates et heures)\n3. **Vos coordonnees**\n\nVous pouvez aussi me fournir votre courriel ou telephone pour qu'un agent vous contacte directement.",
  },
  'procedure': {
    content: "Voici les etapes d'un achat immobilier au Quebec:\n\n**1. Pre-approbation hypothecaire**\nObtenez une preuve de financement de votre banque.\n\n**2. Recherche et visites**\nVisitez des proprietes avec votre agent.\n\n**3. Offre d'achat**\nNegociez le prix et les conditions.\n\n**4. Acceptation**\nSignature de la promesse d'achat.\n\n**5. Inspection**\nFaites inspecter le bien.\n\n**6. Signature chez le notaire**\nFinalisez la transaction.\n\nAvez-vous des questions sur une etape specifique?",
  },
  'estimation': {
    content: "Pour estimer la valeur de votre bien ou un bien qui vous interesse, je prends en compte:\n\n**Facteurs determines:**\n- Localisation et quartier\n- Surface habitable\n- Nombre de pieces\n- Annee de construction\n- Etat general\n\n**Donnees de marche:**\n- Prix des ventes recentes similaires\n- Tendances du marche local\n- Rapport offre/demande\n\nDesirez-vous une **estimation gratuite** de votre propriete actuelle ou d'un bien que vous avez vu?",
  },
};

export function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: AI_RESPONSES.default.content,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const analyzeMessage = (msg: string): string => {
    const lowerMsg = msg.toLowerCase();
    if (lowerMsg.includes('maison') && lowerMsg.includes('montreal')) return 'montreal';
    if (lowerMsg.includes('maison')) return 'maison';
    if (lowerMsg.includes('condo')) return 'condo';
    if (lowerMsg.includes('budget') || lowerMsg.includes('sous') || lowerMsg.includes('$')) return 'budget';
    if (lowerMsg.includes('montreal') || lowerMsg.includes('montreal')) return 'montreal';
    if (lowerMsg.includes('rdv') || lowerMsg.includes('rendez') || lowerMsg.includes('visiter')) return 'rdv';
    if (lowerMsg.includes('procedure') || lowerMsg.includes('etapes') || lowerMsg.includes('comment')) return 'procedure';
    if (lowerMsg.includes('estimation') || lowerMsg.includes('valeur') || lowerMsg.includes('prix')) return 'estimation';
    return 'default';
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

    const responseKey = analyzeMessage(input);
    const response = AI_RESPONSES[responseKey] || AI_RESPONSES.default;

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response.content,
      timestamp: new Date(),
      properties: response.type === 'properties' ? [] : undefined,
      actions: responseKey === 'rdv' ? [
        { type: 'schedule_visit', label: 'Planifier une visite' },
        { type: 'request_info', label: 'Parler a un agent' },
      ] : undefined,
    };

    setMessages((prev) => [...prev, aiMessage]);
    setIsTyping(false);
  };

  const handleQuickAction = (query: string) => {
    setInput(query);
    inputRef.current?.focus();
  };

  return (
    <Card className="flex flex-col h-[calc(100vh-12rem)] md:h-[700px] overflow-hidden shadow-2xl border-0 rounded-2xl">
      {/* Header */}
      <div className="shrink-0 bg-gradient-to-r from-teal-500 to-cyan-500 p-4 text-white">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-full bg-white/20 flex items-center justify-center">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">ImmoCan Assistant</h3>
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-sm text-white/90">En ligne - Pret a vous aider</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex gap-3',
                message.role === 'user' && 'flex-row-reverse'
              )}
            >
              <Avatar className="h-8 w-8 shrink-0">
                {message.role === 'assistant' ? (
                  <AvatarFallback className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white">
                    <Sparkles className="h-4 w-4" />
                  </AvatarFallback>
                ) : (
                  <AvatarFallback className="bg-slate-200">
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                )}
              </Avatar>

              <div
                className={cn(
                  'rounded-2xl px-4 py-3 max-w-[85%] md:max-w-[75%]',
                  message.role === 'assistant'
                    ? 'bg-muted'
                    : 'bg-primary text-primary-foreground'
                )}
              >
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </div>

                {message.actions && (
                  <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border/50">
                    {message.actions.map((action, idx) => (
                      <Button
                        key={idx}
                        size="sm"
                        variant="outline"
                        className="bg-white"
                      >
                        {action.label === 'Planifier une visite' && <Calendar className="h-3 w-3 mr-1.5" />}
                        {action.label === 'Parler a un agent' && <Phone className="h-3 w-3 mr-1.5" />}
                        {action.label}
                      </Button>
                    ))}
                  </div>
                )}

                <div
                  className={cn(
                    'text-xs mt-2 opacity-60',
                    message.role === 'user' && 'text-right'
                  )}
                >
                  {message.timestamp.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' } as React.CSSProperties} />
                  <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' } as React.CSSProperties} />
                  <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' } as React.CSSProperties} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick actions */}
        {messages.length === 1 && (
          <div className="mt-6 space-y-3">
            <p className="text-sm text-muted-foreground font-medium">Suggestions populaires:</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_ACTIONS.map((action, idx) => (
                <Button
                  key={idx}
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  onClick={() => handleQuickAction(action.query)}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </ScrollArea>

      {/* Input */}
      <div className="shrink-0 border-t p-4 bg-white dark:bg-slate-900">
        <div className="flex gap-3">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Posez votre question..."
            className="h-12 rounded-xl"
            disabled={isTyping}
          />
          <Button
            size="icon"
            className="btn-primary h-12 w-12 rounded-xl shrink-0"
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
          >
            {isTyping ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Repondu en temps reel par notre IA - Disponible 24/7
        </p>
      </div>
    </Card>
  );
}
