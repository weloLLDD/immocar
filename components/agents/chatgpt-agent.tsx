'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sparkles,
  Send,
  User,
  Phone,
  Mail,
  Target,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Building2,
  MapPin,
  Bed,
  Calendar,
  Star,
  MessageSquare,
  ArrowRight,
  Loader2,
  Bot,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  QUALIFICATION_QUESTIONS,
  calculateLeadQuality,
  determinePriority,
  extractBudget,
  extractCities,
  extractBedrooms,
  extractPropertyType,
  extractTimeframe,
  extractEmail,
  extractPhone,
  extractName
} from '@/lib/ai/client-agent';
import { useOpenAIChat } from '@/lib/ai/use-openai';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ConversationState {
  stage: 'greeting' | 'qualifying' | 'scheduling' | 'complete';
  collectedData: {
    name?: string;
    email?: string;
    phone?: string;
    budget_min?: number;
    budget_max?: number;
    property_type?: string;
    preferred_cities?: string[];
    min_bedrooms?: number;
    timeframe?: string;
    financing_preapproved?: boolean;
  };
  leadQuality: number;
  priority: 'hot' | 'warm' | 'cold';
  readyForAgent: boolean;
}

const GREETING_MESSAGE = `Bonjour! Je suis l'assistant IA ImmoCan, propulse par ChatGPT. Je suis la pour vous aider a trouver la propriete parfaite au Canada!

Pour mieux vous accompagner, j'aimerais en savoir plus sur votre recherche.

Quel type de propriete recherchez-vous? (Maison, Condo, Appartement, Duplex ou Terrain)`;

export function ChatGPTProactiveAgent() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: GREETING_MESSAGE, timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [conversationState, setConversationState] = useState<ConversationState>({
    stage: 'greeting',
    collectedData: {},
    leadQuality: 0,
    priority: 'warm',
    readyForAgent: false
  });
  const [showLeadSummary, setShowLeadSummary] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { sendMessage, isLoading, error } = useOpenAIChat();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const extractInfoFromMessage = useCallback((input: string, existingData: ConversationState['collectedData']) => {
    const updates: Partial<ConversationState['collectedData']> = {};

    const budget = extractBudget(input);
    if (budget.max) updates.budget_max = budget.max;
    if (budget.min) updates.budget_min = budget.min;

    const cities = extractCities(input);
    if (cities.length > 0 && !existingData.preferred_cities?.includes(cities[0])) {
      updates.preferred_cities = [...(existingData.preferred_cities || []), ...cities];
    }

    const bedrooms = extractBedrooms(input);
    if (bedrooms) updates.min_bedrooms = bedrooms;

    const propertyType = extractPropertyType(input);
    if (propertyType) updates.property_type = propertyType;

    const timeframe = extractTimeframe(input);
    if (timeframe) updates.timeframe = timeframe;

    const email = extractEmail(input);
    if (email) updates.email = email;

    const phone = extractPhone(input);
    if (phone) updates.phone = phone;

    const name = extractName(input);
    if (name) updates.name = name;

    const lowerInput = input.toLowerCase();
    if (/pre-app|preapp|approbation|approval|financement|financing|hypoth/i.test(lowerInput)) {
      updates.financing_preapproved = true;
    }
    if (lowerInput.includes('pas encore') || lowerInput.includes('not yet')) {
      updates.financing_preapproved = false;
    }

    return updates;
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    // Extract information from user message
    const infoUpdates = extractInfoFromMessage(input, conversationState.collectedData);
    const newCollectedData = { ...conversationState.collectedData, ...infoUpdates };
    const newQuality = calculateLeadQuality(newCollectedData as any);
    const newPriority = determinePriority(input);

    // Build context for OpenAI
    const openaiMessages = messages.map(m => ({
      role: m.role,
      content: m.content
    }));
    openaiMessages.push({ role: 'user', content: input });

    // Check if ready for agent
    const readyForAgent =
      !!newCollectedData.property_type &&
      (newCollectedData.preferred_cities?.length ?? 0) > 0 &&
      (!!newCollectedData.budget_max || !!newCollectedData.budget_min) &&
      (!!newCollectedData.email || !!newCollectedData.phone);

    // Call OpenAI through edge function
    const result = await sendMessage(openaiMessages, {
      context: {
        propertyType: newCollectedData.property_type,
        budget: newCollectedData.budget_max,
        cities: newCollectedData.preferred_cities,
        bedrooms: newCollectedData.min_bedrooms,
        timeframe: newCollectedData.timeframe,
        financing: newCollectedData.financing_preapproved,
      }
    });

    let responseContent = result?.message || '';

    // If ready for agent, append transfer info
    if (readyForAgent && newQuality >= 60) {
      responseContent += `

**Excellent! J'ai toutes les informations necessaires.**

Votre profil est complet - un agent certifie vous contactera dans les plus brefs delais pour vous presenter des proprietes correspondant a vos criteres. Souhaitez-vous voir des proprietes maintenant?`;

      setConversationState({
        stage: 'complete',
        collectedData: newCollectedData,
        leadQuality: newQuality,
        priority: newPriority === 'hot' || conversationState.priority === 'hot' ? 'hot' : newPriority,
        readyForAgent: true
      });
    } else {
      setConversationState(prev => ({
        ...prev,
        collectedData: newCollectedData,
        leadQuality: newQuality,
        priority: prev.priority === 'hot' ? 'hot' : newPriority,
        readyForAgent: false
      }));
    }

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: responseContent,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMessage]);
  };

  const handleQuickReply = (reply: string) => {
    setInput(reply);
    setTimeout(() => {
      handleSend();
    }, 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* Main Chat */}
      <div className="lg:col-span-2">
        <Card className="h-full flex flex-col border-0 shadow-xl">
          {/* Header */}
          <CardHeader className="pb-4 border-b bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center relative">
                  <Bot className="h-6 w-6" />
                  <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-green-400 border-2 border-white" />
                </div>
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    Agent IA ChatGPT
                    <Badge variant="secondary" className="bg-white/20 text-white text-xs">
                      GPT-4o
                    </Badge>
                  </CardTitle>
                  <div className="flex items-center gap-2 text-sm text-white/90">
                    <Sparkles className="h-3 w-3" />
                    Intelligence artificielle avancee
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-white",
                    conversationState.priority === 'hot' && "bg-rose-500",
                    conversationState.priority === 'warm' && "bg-amber-500",
                    conversationState.priority === 'cold' && "bg-slate-500"
                  )}
                >
                  <Target className="h-3 w-3 mr-1" />
                  {conversationState.priority === 'hot' ? 'Urgent' : conversationState.priority === 'warm' ? 'Actif' : 'En cours'}
                </Badge>

                <Badge variant="secondary" className="bg-white/20 text-white">
                  <Star className="h-3 w-3 mr-1" />
                  {conversationState.leadQuality}%
                </Badge>
              </div>
            </div>
          </CardHeader>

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
                    <AvatarFallback className={cn(
                      message.role === 'assistant'
                        ? 'bg-gradient-to-br from-teal-500 to-cyan-600 text-white'
                        : 'bg-slate-200'
                    )}>
                      {message.role === 'assistant' ? (
                        <Bot className="h-4 w-4" />
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                    </AvatarFallback>
                  </Avatar>

                  <div
                    className={cn(
                      'rounded-2xl px-4 py-3 max-w-[85%]',
                      message.role === 'assistant'
                        ? 'bg-muted'
                        : 'bg-primary text-primary-foreground'
                    )}
                  >
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                      {message.content}
                    </div>
                    <div
                      className={cn(
                        'text-xs mt-2 opacity-60',
                        message.role === 'user' && 'text-right'
                      )}
                    >
                      {message.timestamp.toLocaleTimeString('fr-CA', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white">
                      <Bot className="h-4 w-4" />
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

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                  <Button size="sm" variant="ghost" onClick={handleSend}>
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Reessayer
                  </Button>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Quick Replies */}
          <div className="px-4 py-2 border-t flex flex-wrap gap-2">
            {!conversationState.collectedData.property_type && (
              <>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Je cherche une maison')}>Maison</Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Je cherche un condo')}>Condo</Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Un appartement')}>Appartement</Button>
              </>
            )}
            {conversationState.collectedData.property_type && !conversationState.collectedData.preferred_cities?.length && (
              <>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('A Montreal')}>Montreal</Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('A Toronto')}>Toronto</Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('A Vancouver')}>Vancouver</Button>
              </>
            )}
            {conversationState.readyForAgent && (
              <Button className="btn-primary" onClick={() => setShowLeadSummary(true)}>
                Voir les proprietes
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t">
            <div className="flex gap-3">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Posez votre question..."
                className="h-12 rounded-xl"
                disabled={isLoading}
              />
              <Button
                className="btn-primary h-12 w-12 rounded-xl"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Sidebar - Lead Info */}
      <div className="space-y-4">
        {/* Lead Progress */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4 text-teal-500" />
              Donnees collectees
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              {[
                { key: 'Type de bien', value: conversationState.collectedData.property_type },
                { key: 'Ville', value: conversationState.collectedData.preferred_cities?.join(', ') },
                { key: 'Budget', value: conversationState.collectedData.budget_max ? `${conversationState.collectedData.budget_max.toLocaleString('fr-CA')} $` : null },
                { key: 'Chambres', value: conversationState.collectedData.min_bedrooms?.toString() },
                { key: 'Delai', value: conversationState.collectedData.timeframe },
                { key: 'Financement', value: conversationState.collectedData.financing_preapproved !== undefined ? (conversationState.collectedData.financing_preapproved ? 'Pre-approuve' : 'En cours') : null },
                { key: 'Nom', value: conversationState.collectedData.name },
                { key: 'Contact', value: conversationState.collectedData.email || conversationState.collectedData.phone },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{item.key}</span>
                  <span className="font-medium flex items-center gap-1">
                    {item.value ? (
                      <>
                        <CheckCircle className="h-3 w-3 text-teal-500" />
                        {item.value}
                      </>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t">
              <div className="text-sm text-muted-foreground mb-2">Score de qualification</div>
              <div className="h-3 rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-500",
                    conversationState.leadQuality >= 80 ? "bg-green-500" :
                    conversationState.leadQuality >= 50 ? "bg-amber-500" : "bg-slate-400"
                  )}
                  style={{ width: `${conversationState.leadQuality}%` }}
                />
              </div>
              <div className="text-right text-sm font-medium mt-1">{conversationState.leadQuality}%</div>
            </div>
          </CardContent>
        </Card>

        {/* Agent Actions */}
        {conversationState.readyForAgent && (
          <Card className="border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950/30 dark:to-cyan-950/30">
            <CardContent className="pt-6 space-y-4">
              <div className="text-center">
                <CheckCircle className="h-12 w-12 mx-auto text-teal-500 mb-2" />
                <p className="font-semibold">Client qualifie!</p>
                <p className="text-sm text-muted-foreground">Pret pour contact agent</p>
              </div>

              <div className="space-y-2">
                <Button className="w-full btn-primary">
                  <Phone className="h-4 w-4 mr-2" />
                  Appeler maintenant
                </Button>
                <Button variant="outline" className="w-full">
                  <Calendar className="h-4 w-4 mr-2" />
                  Planifier rendez-vous
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Lead Summary Dialog */}
      <Dialog open={showLeadSummary} onOpenChange={setShowLeadSummary}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Client qualifie avec succes!</DialogTitle>
            <DialogDescription>
              Resume du profil client pret pour transfert a un agent.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-xs text-muted-foreground">Type</p>
                <p className="font-semibold">{conversationState.collectedData.property_type || '-'}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-xs text-muted-foreground">Budget</p>
                <p className="font-semibold">{conversationState.collectedData.budget_max?.toLocaleString('fr-CA') || '-'} $</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-xs text-muted-foreground">Ville</p>
                <p className="font-semibold">{conversationState.collectedData.preferred_cities?.[0] || '-'}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-xs text-muted-foreground">Delai</p>
                <p className="font-semibold">{conversationState.collectedData.timeframe || '-'}</p>
              </div>
            </div>

            {(conversationState.collectedData.email || conversationState.collectedData.phone) && (
              <div className="p-3 rounded-lg border border-primary/20 bg-primary/5">
                <p className="text-xs text-muted-foreground mb-2">Contact</p>
                <div className="flex items-center gap-4">
                  {conversationState.collectedData.email && (
                    <div className="flex items-center gap-1 text-sm">
                      <Mail className="h-4 w-4 text-teal-500" />
                      {conversationState.collectedData.email}
                    </div>
                  )}
                  {conversationState.collectedData.phone && (
                    <div className="flex items-center gap-1 text-sm">
                      <Phone className="h-4 w-4 text-teal-500" />
                      {conversationState.collectedData.phone}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLeadSummary(false)}>Fermer</Button>
            <Button className="btn-primary">Transferer a un agent<ArrowRight className="h-4 w-4 ml-2" /></Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
