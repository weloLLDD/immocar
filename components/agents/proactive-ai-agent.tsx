'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  DollarSign,
  MapPin,
  Bed,
  Calendar,
  Star,
  MessageSquare,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  ClientLead,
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

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ConversationState {
  stage: 'greeting' | 'qualifying' | 'scheduling' | 'complete';
  collectedData: Partial<ClientLead>;
  askedQuestions: string[];
  currentQuestion: string | null;
  leadQuality: number;
  priority: 'hot' | 'warm' | 'cold';
  readyForAgent: boolean;
}

const GREETING_MESSAGE = `Bonjour! Je suis l'assistant IA ImmoCan. Je suis la pour vous aider a trouver la propriete parfaite! 🏠

Pour mieux vous accompagner, j'aimerais en savoir plus sur votre recherche. Cela me permettra de vous proposer des biens correspondant exactement a vos besoins.

Commencons! Quel type de propriete recherchez-vous?`;

const QUALIFICATION_FLOW = [
  { key: 'property_type', question: QUALIFICATION_QUESTIONS.property_type.fr },
  { key: 'location', question: QUALIFICATION_QUESTIONS.location.fr },
  { key: 'budget', question: QUALIFICATION_QUESTIONS.budget.fr },
  { key: 'bedrooms', question: QUALIFICATION_QUESTIONS.bedrooms.fr },
  { key: 'timeframe', question: QUALIFICATION_QUESTIONS.timeframe.fr },
  { key: 'financing', question: QUALIFICATION_QUESTIONS.financing.fr },
  { key: 'name', question: QUALIFICATION_QUESTIONS.name.fr },
  { key: 'contact', question: QUALIFICATION_QUESTIONS.contact.fr },
];

export function ProactiveAIAgent() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: GREETING_MESSAGE, timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationState, setConversationState] = useState<ConversationState>({
    stage: 'greeting',
    collectedData: {},
    askedQuestions: [],
    currentQuestion: 'property_type',
    leadQuality: 0,
    priority: 'warm',
    readyForAgent: false
  });
  const [showLeadSummary, setShowLeadSummary] = useState(false);
  const [viewingProfiles, setViewingProfiles] = useState<'chat' | 'leads'>('chat');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const processUserInput = useCallback((input: string): { response: string; updates: Partial<ConversationState> } => {
    const lowerInput = input.toLowerCase();
    let updates: Partial<ConversationState> = {};
    const dataUpdates: Partial<ConversationState['collectedData']> = {};

    // Extract information from user input
    const budget = extractBudget(input);
    if (budget.max) dataUpdates.budget_max = budget.max;
    if (budget.min) dataUpdates.budget_min = budget.min;

    const cities = extractCities(input);
    if (cities.length > 0) dataUpdates.preferred_cities = cities;

    const bedrooms = extractBedrooms(input);
    if (bedrooms) dataUpdates.min_bedrooms = bedrooms;

    const propertyType = extractPropertyType(input);
    if (propertyType) dataUpdates.property_type = propertyType;

    const timeframe = extractTimeframe(input);
    if (timeframe) dataUpdates.timeframe = timeframe;

    const email = extractEmail(input);
    if (email) dataUpdates.email = email;

    const phone = extractPhone(input);
    if (phone) dataUpdates.phone = phone;

    const name = extractName(input);
    if (name) dataUpdates.name = name;

    // Check for financing
    if (/pre-app|preapp|approbation|approval|financement|financing|hypoth/i.test(lowerInput)) {
      dataUpdates.financing_preapproved = true;
    }
    if (/pas encore|not yet|non|no\s|sans/i.test(lowerInput)) {
      dataUpdates.financing_preapproved = false;
    }

    // Check for contact preference
    if (/courriel|email|mail/i.test(lowerInput)) {
      dataUpdates.preferred_contact = 'email';
    }
    if (/telephone|phone|tel|appel/i.test(lowerInput)) {
      dataUpdates.preferred_contact = 'phone';
    }

    updates.collectedData = { ...conversationState.collectedData, ...dataUpdates };

    // Calculate quality score
    const newQuality = calculateLeadQuality(updates.collectedData);
    updates.leadQuality = newQuality;

    // Determine priority
    const newPriority = determinePriority(input);
    if (newPriority !== conversationState.priority) {
      updates.priority = newPriority;
    }

    // Find next question to ask
    const askedQuestions = [...conversationState.askedQuestions];
    const currentQuestionKey = conversationState.currentQuestion;

    if (currentQuestionKey) {
      askedQuestions.push(currentQuestionKey);
    }
    updates.askedQuestions = askedQuestions;

    // Find next question
    const nextQuestion = QUALIFICATION_FLOW.find(q => !askedQuestions.includes(q.key));

    // Generate response
    let response = '';

    if (dataUpdates.property_type && !conversationState.collectedData.property_type) {
      response = `Excellent choix! ${propertyType === 'house' ? 'Les maisons offrent beaucoup d\'espace et de prive.' : propertyType === 'condo' ? 'Les condos sont parfaits pour un mode de vie urbain!' : 'Je comprends votre preference.'}\n\n`;
    }

    if (cities.length > 0 && conversationState.collectedData.preferred_cities?.length === 0) {
      response += `${cities[0]} est une excellente region! Le marche y est tres actif.\n\n`;
    }

    if (budget.max && !conversationState.collectedData.budget_max) {
      response += `Votre budget de ${budget.max.toLocaleString('fr-CA')} $ est bien note. Il y a de tres belles options dans cette gamme!\n\n`;
    }

    if (timeframe && timeframe === 'immediate') {
      updates.priority = 'hot';
      response = `Je comprends que c'est urgent! Nous allons accelerer le processus pour vous trouver un bien rapidement.\n\n`;
    }

    // Check if ready for agent
    const readyForAgent =
      !!updates.collectedData.property_type &&
      (updates.collectedData.preferred_cities?.length ?? 0) > 0 &&
      (!!updates.collectedData.budget_max || !!updates.collectedData.budget_min) &&
      (!!updates.collectedData.email || !!updates.collectedData.phone);

    if (readyForAgent && newQuality >= 60) {
      updates.readyForAgent = true;
      updates.stage = 'complete';

      response = `Parfait! J'ai toutes les informations necessaires. 🎉

**Resume de votre recherche:**
• Type: ${updates.collectedData.property_type}
• Ville: ${updates.collectedData.preferred_cities?.join(', ')}
• Budget: ${updates.collectedData.budget_max ? `${updates.collectedData.budget_max.toLocaleString('fr-CA')} $` : 'A definir'}
• Chambres: ${updates.collectedData.min_bedrooms || 'Non specifie'}
• Delai: ${updates.collectedData.timeframe === 'immediate' ? 'Urgent' : updates.collectedData.timeframe || 'Flexible'}

Je vais vous mettre en contact avec un de nos agents certifies qui vous contactera dans les plus brefs delais. En attendant, vous pouvez consulter les proprietes correspondant a vos criteres. Souhaitez-vous que je vous montre des options maintenant?`;
    } else if (nextQuestion) {
      updates.currentQuestion = nextQuestion.key;
      response = `${response}${nextQuestion.question}`;
    } else {
      updates.currentQuestion = null;
      response = `${response}\n\nSouhaitez-vous que je vous montre des proprietes correspondant a vos criteres?`;
    }

    return { response, updates };
  }, [conversationState]);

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
    setIsTyping(true);

    // Simulate AI thinking
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));

    const { response, updates } = processUserInput(input);

    setConversationState(prev => ({ ...prev, ...updates }));

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMessage]);
    setIsTyping(false);
  };

  const handleQuickReply = (reply: string) => {
    setInput(reply);
    setTimeout(() => handleSend(), 100);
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
                <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-lg">Agent IA Proactif</CardTitle>
                  <div className="flex items-center gap-2 text-sm text-white/90">
                    <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                    En ligne - Qualification automatique
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-white",
                    conversationState.priority === 'hot' && 'bg-rose-500',
                    conversationState.priority === 'warm' && 'bg-amber-500',
                    conversationState.priority === 'cold' && 'bg-slate-500'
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
                        <Sparkles className="h-4 w-4" />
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

              {isTyping && (
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white">
                      <Sparkles className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Quick Replies */}
          <div className="px-4 py-2 border-t flex flex-wrap gap-2">
            {conversationState.currentQuestion === 'property_type' && (
              <>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Je cherche une maison')}>
                  <Building2 className="h-3 w-3 mr-1" /> Maison
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Je cherche un condo')}>
                  <Building2 className="h-3 w-3 mr-1" /> Condo
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Un appartement')}>
                  <Building2 className="h-3 w-3 mr-1" /> Appartement
                </Button>
              </>
            )}
            {conversationState.currentQuestion === 'location' && (
              <>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('A Montreal')}>
                  <MapPin className="h-3 w-3 mr-1" /> Montreal
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('A Toronto')}>
                  <MapPin className="h-3 w-3 mr-1" /> Toronto
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Vancouver')}>
                  <MapPin className="h-3 w-3 mr-1" /> Vancouver
                </Button>
              </>
            )}
            {conversationState.currentQuestion === 'financing' && (
              <>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Oui, j\'ai une pre-approbation')}>
                  <CheckCircle className="h-3 w-3 mr-1" /> Oui
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Pas encore')}>
                  <Clock className="h-3 w-3 mr-1" /> Pas encore
                </Button>
              </>
            )}
            {conversationState.currentQuestion === 'contact' && (
              <>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Par courriel')}>
                  <Mail className="h-3 w-3 mr-1" /> Courriel
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleQuickReply('Par telephone')}>
                  <Phone className="h-3 w-3 mr-1" /> Telephone
                </Button>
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
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Repondez ici..."
                className="h-12 rounded-xl"
                disabled={isTyping}
              />
              <Button
                className="btn-primary h-12 w-12 rounded-xl"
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
              Progression de la qualification
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              {[
                { key: 'Type de bien', value: conversationState.collectedData.property_type },
                { key: 'Ville', value: conversationState.collectedData.preferred_cities?.join(', ') },
                { key: 'Budget', value: conversationState.collectedData.budget_max?.toLocaleString('fr-CA') + ' $' },
                { key: 'Chambres', value: conversationState.collectedData.min_bedrooms?.toString() },
                { key: 'Delai', value: conversationState.collectedData.timeframe },
                { key: 'Financement', value: conversationState.collectedData.financing_preapproved !== null ? (conversationState.collectedData.financing_preapproved ? 'Pre-approuve' : 'En cours') : null },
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

        {/* Priority Status */}
        <Card className={cn(
          "border-2",
          conversationState.priority === 'hot' && "border-rose-500 bg-rose-50 dark:bg-rose-950/20",
          conversationState.priority === 'warm' && "border-amber-500 bg-amber-50 dark:bg-amber-950/20",
          conversationState.priority === 'cold' && "border-slate-300"
        )}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className={cn(
                "h-12 w-12 rounded-full flex items-center justify-center",
                conversationState.priority === 'hot' && "bg-rose-500 text-white",
                conversationState.priority === 'warm' && "bg-amber-500 text-white",
                conversationState.priority === 'cold' && "bg-slate-200 text-slate-600"
              )}>
                {conversationState.priority === 'hot' ? (
                  <AlertCircle className="h-6 w-6" />
                ) : (
                  <TrendingUp className="h-6 w-6" />
                )}
              </div>
              <div>
                <p className="font-semibold">
                  {conversationState.priority === 'hot' ? 'Client urgent' :
                   conversationState.priority === 'warm' ? 'Client actif' : 'Client en reflexion'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {conversationState.priority === 'hot' ? 'Contact immediat recommande' :
                   conversationState.priority === 'warm' ? 'Suivi regulier' : 'Nurture progressif'}
                </p>
              </div>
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
                <p className="text-sm text-muted-foreground">Pret pour etre contacte par un agent</p>
              </div>

              <div className="space-y-2">
                <Button className="w-full btn-primary">
                  <Phone className="h-4 w-4 mr-2" />
                  Appeler maintenant
                </Button>
                <Button variant="outline" className="w-full">
                  <Calendar className="h-4 w-4 mr-2" />
                  Planifier un rendez-vous
                </Button>
                <Button variant="ghost" className="w-full">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Envoyer un message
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
              Voici le resume du profil client pret pour etre transferer a un agent.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-xs text-muted-foreground">Type de bien</p>
                <p className="font-semibold">{conversationState.collectedData.property_type || '-'}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-xs text-muted-foreground">Budget</p>
                <p className="font-semibold">
                  {conversationState.collectedData.budget_max?.toLocaleString('fr-CA') || '-'} $
                </p>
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

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
              <span className="text-sm">Score de qualification</span>
              <Badge variant={conversationState.leadQuality >= 80 ? "default" : "secondary"}>
                {conversationState.leadQuality}%
              </Badge>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLeadSummary(false)}>
              Fermer
            </Button>
            <Button className="btn-primary">
              Transferer a un agent
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
