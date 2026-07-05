'use client';

import Link from 'next/link';
import { AIChat } from '@/components/chat/ai-chat';
import { Button } from '@/components/ui/button';
import { Building2, ArrowLeft, Phone, Mail, Clock, MapPin } from 'lucide-react';

export default function AssistantPage() {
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
              </div>
            </Link>

            <Link href="/">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto max-w-4xl px-4 md:px-6 py-8">
        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          {/* Chat */}
          <div>
            <AIChat />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border">
              <h3 className="font-semibold mb-4">Parler a un humain?</h3>
              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-teal-500" />
                  <span>1-800-IMMO-CAN</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-teal-500" />
                  <span>contact@immocan.ca</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-teal-500" />
                  <span>Lun-Ven: 9h-18h</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-teal-500" />
                  <span>Montreal, QC</span>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-4">Notre IA peut vous aider a:</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-white" />
                  Trouver des proprietes
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-white" />
                  Estimer les couts
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-white" />
                  Expliquer les procedures
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-white" />
                  Prendre rendez-vous
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-white" />
                  Comparer des biens
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
