'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLeads, useUpdateLead } from '@/lib/mongodb/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Building2,
  ArrowLeft,
  Search,
  Phone,
  Mail,
  DollarSign,
  MapPin,
  Clock,
  User,
  Star,
  AlertCircle,
  CheckCircle,
  MessageSquare,
  Sparkles,
  Filter
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  new: { label: 'Nouveau', color: 'bg-blue-500', icon: AlertCircle },
  contacted: { label: 'Contacte', color: 'bg-amber-500', icon: Phone },
  qualified: { label: 'Qualifie', color: 'bg-teal-500', icon: CheckCircle },
  visiting: { label: 'En visite', color: 'bg-purple-500', icon: Building2 },
  negotiating: { label: 'Negoce', color: 'bg-orange-500', icon: DollarSign },
  closed: { label: 'Ferme', color: 'bg-green-500', icon: CheckCircle },
  lost: { label: 'Perdu', color: 'bg-slate-500', icon: AlertCircle },
};

const SOURCE_CONFIG: Record<string, { label: string }> = {
  website: { label: 'Site web' },
  ai_agent: { label: 'Agent IA' },
  referral: { label: 'Reference' },
  advertisement: { label: 'Publicite' },
  other: { label: 'Autre' },
};

export default function LeadsManagementPage() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const { leads, stats, loading, pagination } = useLeads({ status: statusFilter || undefined, limit: 20 });
  const { updateLead, loading: updating } = useUpdateLead();

  const filteredLeads = leads.filter(lead =>
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    await updateLead(leadId, { status: newStatus });
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  ImmoCan
                </span>
                <p className="text-xs text-muted-foreground">Gestion leads</p>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              <Link href="/dashboard/analytics">
                <Button variant="outline">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Analytics
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Gestion des leads</h1>
            <p className="text-muted-foreground">
              {pagination.total} leads au total
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.new || 0}</p>
                  <p className="text-sm text-muted-foreground">Nouveaux</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.contacted || stats['in_progress'] || 0}</p>
                  <p className="text-sm text-muted-foreground">En cours</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.qualified || 0}</p>
                  <p className="text-sm text-muted-foreground">Qualifies</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.closed || 0}</p>
                  <p className="text-sm text-muted-foreground">Convertis</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom ou email..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Tous statuts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Tous</SelectItem>
              <SelectItem value="new">Nouveaux</SelectItem>
              <SelectItem value="contacted">Contactes</SelectItem>
              <SelectItem value="qualified">Qualifies</SelectItem>
              <SelectItem value="visiting">En visite</SelectItem>
              <SelectItem value="closed">Convertis</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Leads List */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="py-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredLeads.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <User className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium">Aucun lead trouve</p>
              <p className="text-muted-foreground">Modifiez vos filtres pour voir plus de resultats</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredLeads.map((lead) => {
              const statusConfig = STATUS_CONFIG[lead.status] || STATUS_CONFIG.new;
              const sourceConfig = SOURCE_CONFIG[lead.source] || SOURCE_CONFIG.other;

              return (
                <Card key={lead._id} className="hover:shadow-md transition-shadow">
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white font-semibold">
                        {lead.name?.[0]?.toUpperCase() || <User className="h-5 w-5" />}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold truncate">{lead.name}</p>
                          <Badge variant="outline" className="text-xs">
                            {sourceConfig.label}
                          </Badge>
                          {lead.qualification_score >= 70 && (
                            <Badge className="bg-yellow-500 text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              Qualifie
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {lead.email}
                          </span>
                          {lead.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {lead.phone}
                            </span>
                          )}
                        </div>
                        {lead.budget_max && (
                          <div className="flex items-center gap-2 mt-2 text-sm">
                            <DollarSign className="h-3 w-3 text-teal-500" />
                            <span>
                              {lead.budget_min?.toLocaleString() || '0'}$ - {lead.budget_max.toLocaleString()}$
                            </span>
                            {lead.preferred_cities && lead.preferred_cities.length > 0 && (
                              <span className="flex items-center gap-1 ml-2">
                                <MapPin className="h-3 w-3" />
                                {lead.preferred_cities.join(', ')}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Status */}
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <Badge className={`${statusConfig.color} text-white`}>
                            <statusConfig.icon className="h-3 w-3 mr-1" />
                            {statusConfig.label}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            Il y a {formatDistanceToNow(new Date(lead.created_at), { locale: fr })}
                          </p>
                        </div>

                        <Select
                          value={lead.status}
                          onValueChange={(v) => handleStatusChange(lead._id, v)}
                          disabled={updating}
                        >
                          <SelectTrigger className="w-8 h-8">
                            <span className="sr-only">Changer statut</span>
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                              <SelectItem key={key} value={key}>{config.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
