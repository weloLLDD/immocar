'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  CalendarDays,
  Clock,
  User,
  Mail,
  Phone,
  Building2,
  MapPin,
  Sparkles,
  Loader2,
  CheckCircle,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useAIAssistant } from '@/lib/ai/use-ai-assistant';

interface AppointmentSchedulerProps {
  propertyId?: string;
  propertyTitle?: string;
  propertyCity?: string;
  propertyPrice?: number;
}

export function AppointmentScheduler({
  propertyId,
  propertyTitle,
  propertyCity,
  propertyPrice,
}: AppointmentSchedulerProps) {
  const [date, setDate] = useState<Date | undefined>();
  const [timeSlot, setTimeSlot] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const { scheduleAppointment, loading } = useAIAssistant();

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00',
  ];

  const handleSchedule = useCallback(async () => {
    if (!date || !timeSlot || !name || !email) return;

    const result = await scheduleAppointment({
      client_name: name,
      client_email: email,
      preferred_date: format(date, 'yyyy-MM-dd'),
      preferred_time: timeSlot,
      property_id: propertyId,
      notes,
    });

    if (result) {
      setConfirmation(result);
    }
  }, [date, timeSlot, name, email, notes, propertyId, scheduleAppointment]);

  if (confirmation) {
    return (
      <Card className="border-green-200 dark:border-green-800">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30">
          <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
            <CheckCircle className="h-5 w-5" />
            Rendez-vous prepare!
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <div className="whitespace-pre-wrap">{confirmation}</div>
          </div>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setConfirmation(null)}
          >
            Prendre un autre rendez-vous
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-teal-500" />
          Planifier une visite
        </CardTitle>
        <CardDescription>
          Reservez une visite avec l'un de nos agents certifie
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Property Info */}
        {propertyTitle && (
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-teal-500 shrink-0" />
              <div>
                <p className="font-medium">{propertyTitle}</p>
                {propertyCity && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {propertyCity}
                  </p>
                )}
                {propertyPrice && (
                  <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">
                    {propertyPrice.toLocaleString('fr-CA')} $
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Date Selection */}
        <div className="space-y-3">
          <Label>Date de visite</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarDays className="h-4 w-4 mr-2" />
                {date ? format(date, 'PPP', { locale: fr }) : "Selectionnez une date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(date) => date < new Date() || date.getDay() === 0}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Time Selection */}
        <div className="space-y-3">
          <Label>Heure</Label>
          <Select value={timeSlot} onValueChange={setTimeSlot}>
            <SelectTrigger>
              <Clock className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Selectionnez une heure" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots.map((slot) => (
                <SelectItem key={slot} value={slot}>{slot}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Contact Info */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom complet</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="name"
                placeholder="Votre nom"
                className="pl-10"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Telephone</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="phone"
                placeholder="514-555-1234"
                className="pl-10"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Courriel</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="votre@email.com"
              className="pl-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">Notes (optionnel)</Label>
          <Textarea
            id="notes"
            placeholder="Questions specifiques, preferences, etc."
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Tips */}
        <div className="bg-teal-50 dark:bg-teal-950/20 rounded-lg p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-400">
            <HelpCircle className="h-4 w-4" />
            Documents a apporter
          </div>
          <ul className="text-sm text-teal-600 dark:text-teal-300 space-y-1">
            <li>• Preuve d'identite</li>
            <li>• Pre-approbation hypothecaire (si applicable)</li>
            <li>• Liste de vos criteres et questions</li>
          </ul>
        </div>

        <Button
          className="w-full btn-primary"
          onClick={handleSchedule}
          disabled={loading || !date || !timeSlot || !name || !email}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 mr-2" />
          )}
          Confirmer le rendez-vous
        </Button>
      </CardContent>
    </Card>
  );
}
