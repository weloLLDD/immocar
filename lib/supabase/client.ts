import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Profile = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: 'client' | 'agent' | 'agency_admin';
  language: 'fr' | 'en';
  created_at: string;
  updated_at: string;
};

export type Agency = {
  id: string;
  name: string;
  logo_url: string | null;
  description: string | null;
  address: string | null;
  city: string | null;
  province: string;
  postal_code: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  owner_id: string | null;
  subscription_plan: string;
  subscription_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Agent = {
  id: string;
  profile_id: string;
  agency_id: string | null;
  license_number: string | null;
  bio: string | null;
  specialization: string[];
  commission_rate: number;
  is_active: boolean;
  total_sales: number;
  rating: number;
  created_at: string;
  updated_at: string;
  profile?: Profile;
  agency?: Agency;
};

export type Client = {
  id: string;
  profile_id: string;
  agent_id: string | null;
  budget_min: number | null;
  budget_max: number | null;
  preferred_cities: string[];
  preferred_property_types: string[];
  min_bedrooms: number | null;
  min_bathrooms: number | null;
  min_surface_area: number | null;
  notes: string | null;
  status: 'active' | 'inactive' | 'bought' | 'rented';
  created_at: string;
  updated_at: string;
  profile?: Profile;
  agent?: Agent;
};

export type Property = {
  id: string;
  agent_id: string | null;
  agency_id: string | null;
  title: string;
  title_en: string | null;
  description: string | null;
  description_en: string | null;
  property_type: 'house' | 'apartment' | 'condo' | 'duplex' | 'land' | 'office' | 'commercial';
  status: 'available' | 'pending' | 'sold' | 'rented';
  transaction_type: 'sale' | 'rent';
  price: number;
  price_per_month: number | null;
  address: string;
  city: string;
  province: string;
  postal_code: string | null;
  neighborhood: string | null;
  latitude: number | null;
  longitude: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  half_bathrooms: number;
  surface_area: number;
  lot_size: number | null;
  year_built: number | null;
  parking_spaces: number;
  garage: boolean;
  pool: boolean;
  basement: boolean;
  air_conditioning: boolean;
  heating_type: string | null;
  flooring: string[];
  amenities: string[];
  features: string[];
  virtual_tour_url: string | null;
  video_url: string | null;
  mls_number: string | null;
  views: number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  images?: PropertyImage[];
  agent?: Agent;
};

export type PropertyImage = {
  id: string;
  property_id: string;
  url: string;
  caption: string | null;
  caption_en: string | null;
  is_primary: boolean;
  display_order: number;
  created_at: string;
};

export type Favorite = {
  id: string;
  client_id: string;
  property_id: string;
  notes: string | null;
  created_at: string;
  property?: Property;
};

export type Appointment = {
  id: string;
  property_id: string;
  client_id: string;
  agent_id: string | null;
  date_time: string;
  duration_minutes: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
  client_notes: string | null;
  agent_notes: string | null;
  confirmation_sent: boolean;
  reminder_sent: boolean;
  created_at: string;
  updated_at: string;
  property?: Property;
  client?: Client;
  agent?: Agent;
};

export type Offer = {
  id: string;
  property_id: string;
  client_id: string;
  agent_id: string | null;
  offer_amount: number;
  offer_type: 'purchase' | 'rent';
  deposit_amount: number | null;
  financing_condition: boolean;
  inspection_condition: boolean;
  closing_date: string | null;
  expiration_date: string | null;
  status: 'pending' | 'accepted' | 'rejected' | 'countered' | 'withdrawn';
  client_message: string | null;
  agent_response: string | null;
  created_at: string;
  updated_at: string;
  property?: Property;
  client?: Client;
};

export type ChatSession = {
  id: string;
  client_id: string;
  agent_id: string | null;
  session_type: 'ai' | 'agent';
  status: 'active' | 'closed';
  summary: string | null;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  session_id: string;
  sender_type: 'client' | 'ai' | 'agent';
  sender_id: string | null;
  message: string;
  metadata: Json | null;
  created_at: string;
};

export type Document = {
  id: string;
  property_id: string | null;
  client_id: string | null;
  agent_id: string | null;
  offer_id: string | null;
  document_type: 'purchase_offer' | 'lease_agreement' | 'disclosure' | 'estimation' | 'property_sheet' | 'invoice' | 'other';
  title: string;
  title_en: string | null;
  content: Json | null;
  file_url: string | null;
  pdf_url: string | null;
  status: 'draft' | 'pending_signature' | 'signed' | 'cancelled';
  created_at: string;
  updated_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string | null;
  data: Json | null;
  read: boolean;
  created_at: string;
};

// Canadian provinces
export const PROVINCES = [
  { code: 'AB', name: 'Alberta', name_fr: 'Alberta' },
  { code: 'BC', name: 'British Columbia', name_fr: 'Colombie-Britannique' },
  { code: 'MB', name: 'Manitoba', name_fr: 'Manitoba' },
  { code: 'NB', name: 'New Brunswick', name_fr: 'Nouveau-Brunswick' },
  { code: 'NL', name: 'Newfoundland and Labrador', name_fr: 'Terre-Neuve-et-Labrador' },
  { code: 'NT', name: 'Northwest Territories', name_fr: 'Territoires du Nord-Ouest' },
  { code: 'NS', name: 'Nova Scotia', name_fr: 'Nouvelle-Ecosse' },
  { code: 'NU', name: 'Nunavut', name_fr: 'Nunavut' },
  { code: 'ON', name: 'Ontario', name_fr: 'Ontario' },
  { code: 'PE', name: 'Prince Edward Island', name_fr: 'Ile-du-Prince-Edouard' },
  { code: 'QC', name: 'Quebec', name_fr: 'Quebec' },
  { code: 'SK', name: 'Saskatchewan', name_fr: 'Saskatchewan' },
  { code: 'YT', name: 'Yukon', name_fr: 'Yukon' },
] as const;

export const PROPERTY_TYPES = {
  house: { en: 'House', fr: 'Maison' },
  apartment: { en: 'Apartment', fr: 'Appartement' },
  condo: { en: 'Condo', fr: 'Condo' },
  duplex: { en: 'Duplex', fr: 'Duplex' },
  land: { en: 'Land', fr: 'Terrain' },
  office: { en: 'Office', fr: 'Bureau' },
  commercial: { en: 'Commercial', fr: 'Commercial' },
} as const;

export const TRANSACTION_TYPES = {
  sale: { en: 'For Sale', fr: 'A vendre' },
  rent: { en: 'For Rent', fr: 'A louer' },
} as const;
