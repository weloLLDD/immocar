/*
# Initial Schema for Canadian Real Estate Platform

1. Purpose
- Complete schema for AI-powered real estate platform
- Multi-user application with three user types: clients, agents, and agency admins
- Supports property listings, appointments, favorites, offers, and AI chat history

2. New Tables
- `profiles` - Extends auth.users with role and contact info
- `agencies` - Real estate agencies
- `agents` - Real estate agents linked to agencies
- `clients` - Client profiles with preferences
- `properties` - Property listings with full details
- `property_images` - Image gallery for properties
- `favorites` - Client's saved properties
- `appointments` - Property viewing appointments
- `offers` - Purchase offers on properties
- `chat_sessions` - AI chat sessions
- `chat_messages` - Messages within chat sessions
- `documents` - Generated documents (contracts, offers, etc.)
- `notifications` - User notifications

3. Security
- RLS enabled on all tables
- Owner-scoped access for private data
- Agency-scoped access for agents
- Public read for properties (listings visible to all)
*/

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  email text NOT NULL,
  first_name text,
  last_name text,
  phone text,
  avatar_url text,
  role text NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'agent', 'agency_admin')),
  language text DEFAULT 'fr' CHECK (language IN ('fr', 'en')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Agencies table
CREATE TABLE IF NOT EXISTS agencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text,
  description text,
  address text,
  city text,
  province text NOT NULL,
  postal_code text,
  phone text,
  email text,
  website text,
  owner_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  subscription_plan text DEFAULT 'basic',
  subscription_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE agencies ENABLE ROW LEVEL SECURITY;

-- Agents table
CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  agency_id uuid REFERENCES agencies(id) ON DELETE CASCADE,
  license_number text,
  bio text,
  specialization text[],
  commission_rate decimal DEFAULT 0.025,
  is_active boolean DEFAULT true,
  total_sales integer DEFAULT 0,
  rating decimal DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE agents ENABLE ROW LEVEL SECURITY;

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  budget_min decimal,
  budget_max decimal,
  preferred_cities text[],
  preferred_property_types text[],
  min_bedrooms integer,
  min_bathrooms integer,
  min_surface_area decimal,
  notes text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'bought', 'rented')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Properties table
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  agency_id uuid REFERENCES agencies(id) ON DELETE SET NULL,
  title text NOT NULL,
  title_en text,
  description text,
  description_en text,
  property_type text NOT NULL CHECK (property_type IN ('house', 'apartment', 'condo', 'duplex', 'land', 'office', 'commercial')),
  status text DEFAULT 'available' CHECK (status IN ('available', 'pending', 'sold', 'rented')),
  transaction_type text NOT NULL CHECK (transaction_type IN ('sale', 'rent')),
  price decimal NOT NULL,
  price_per_month decimal,
  address text NOT NULL,
  city text NOT NULL,
  province text NOT NULL,
  postal_code text,
  neighborhood text,
  latitude decimal,
  longitude decimal,
  bedrooms integer,
  bathrooms integer,
  half_bathrooms integer DEFAULT 0,
  surface_area decimal NOT NULL,
  lot_size decimal,
  year_built integer,
  parking_spaces integer DEFAULT 0,
  garage boolean DEFAULT false,
  pool boolean DEFAULT false,
  basement boolean DEFAULT false,
  air_conditioning boolean DEFAULT false,
  heating_type text,
  flooring text[],
  amenities text[],
  features text[],
  virtual_tour_url text,
  video_url text,
  mls_number text,
  views integer DEFAULT 0,
  is_featured boolean DEFAULT false,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Property images table
CREATE TABLE IF NOT EXISTS property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  url text NOT NULL,
  caption text,
  caption_en text,
  is_primary boolean DEFAULT false,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;

-- Favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(client_id, property_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  date_time timestamptz NOT NULL,
  duration_minutes integer DEFAULT 60,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  client_notes text,
  agent_notes text,
  confirmation_sent boolean DEFAULT false,
  reminder_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Offers table
CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  offer_amount decimal NOT NULL,
  offer_type text DEFAULT 'purchase' CHECK (offer_type IN ('purchase', 'rent')),
  deposit_amount decimal,
  financing_condition boolean DEFAULT true,
  inspection_condition boolean DEFAULT true,
  closing_date date,
  expiration_date date,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'countered', 'withdrawn')),
  client_message text,
  agent_response text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- Chat sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  session_type text DEFAULT 'ai' CHECK (session_type IN ('ai', 'agent')),
  status text DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  summary text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES chat_sessions(id) ON DELETE CASCADE,
  sender_type text NOT NULL CHECK (sender_type IN ('client', 'ai', 'agent')),
  sender_id uuid,
  message text NOT NULL,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id) ON DELETE SET NULL,
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  offer_id uuid REFERENCES offers(id) ON DELETE SET NULL,
  document_type text NOT NULL CHECK (document_type IN ('purchase_offer', 'lease_agreement', 'disclosure', 'estimation', 'property_sheet', 'invoice', 'other')),
  title text NOT NULL,
  title_en text,
  content jsonb,
  file_url text,
  pdf_url text,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'pending_signature', 'signed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text,
  data jsonb,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

-- RLS Policies for agencies
DROP POLICY IF EXISTS "Public can view agencies" ON agencies;
CREATE POLICY "Public can view agencies" ON agencies FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Agency owners can update own agency" ON agencies;
CREATE POLICY "Agency owners can update own agency" ON agencies FOR UPDATE
  TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Agency owners can insert agency" ON agencies;
CREATE POLICY "Agency owners can insert agency" ON agencies FOR INSERT
  TO authenticated WITH CHECK (true);

-- RLS Policies for agents
DROP POLICY IF EXISTS "Public can view agents" ON agents;
CREATE POLICY "Public can view agents" ON agents FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "Agents can update own profile" ON agents;
CREATE POLICY "Agents can update own profile" ON agents FOR UPDATE
  TO authenticated USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "Agency admins can manage agents" ON agents;
CREATE POLICY "Agency admins can manage agents" ON agents FOR ALL
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN agencies a ON a.owner_id = p.id
      WHERE p.id = auth.uid() AND a.id = agents.agency_id
    )
  );

DROP POLICY IF EXISTS "Agents can insert own agent record" ON agents;
CREATE POLICY "Agents can insert own agent record" ON agents FOR INSERT
  TO authenticated WITH CHECK (profile_id = auth.uid());

-- RLS Policies for clients
DROP POLICY IF EXISTS "Clients can view own profile" ON clients;
CREATE POLICY "Clients can view own profile" ON clients FOR SELECT
  TO authenticated USING (profile_id = auth.uid());

DROP POLICY IF EXISTS "Agents can view their clients" ON clients;
CREATE POLICY "Agents can view their clients" ON clients FOR SELECT
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM agents WHERE agents.id = clients.agent_id AND agents.profile_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Clients can update own profile" ON clients;
CREATE POLICY "Clients can update own profile" ON clients FOR UPDATE
  TO authenticated USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "Clients can insert own profile" ON clients;
CREATE POLICY "Clients can insert own profile" ON clients FOR INSERT
  TO authenticated WITH CHECK (profile_id = auth.uid());

-- RLS Policies for properties
DROP POLICY IF EXISTS "Public can view published properties" ON properties;
CREATE POLICY "Public can view published properties" ON properties FOR SELECT
  TO anon, authenticated USING (is_published = true OR agent_id IN (
    SELECT id FROM agents WHERE profile_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Agents can manage own properties" ON properties;
CREATE POLICY "Agents can manage own properties" ON properties FOR ALL
  TO authenticated USING (agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid()));

-- RLS Policies for property_images
DROP POLICY IF EXISTS "Public can view property images" ON property_images;
CREATE POLICY "Public can view property images" ON property_images FOR SELECT
  TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM properties WHERE properties.id = property_images.property_id)
  );

DROP POLICY IF EXISTS "Agents can manage property images" ON property_images;
CREATE POLICY "Agents can manage property images" ON property_images FOR ALL
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM properties p
      JOIN agents a ON a.id = p.agent_id
      WHERE p.id = property_images.property_id AND a.profile_id = auth.uid()
    )
  );

-- RLS Policies for favorites
DROP POLICY IF EXISTS "Clients can view own favorites" ON favorites;
CREATE POLICY "Clients can view own favorites" ON favorites FOR SELECT
  TO authenticated USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Clients can manage own favorites" ON favorites;
CREATE POLICY "Clients can manage own favorites" ON favorites FOR ALL
  TO authenticated USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

-- RLS Policies for appointments
DROP POLICY IF EXISTS "Clients can view own appointments" ON appointments;
CREATE POLICY "Clients can view own appointments" ON appointments FOR SELECT
  TO authenticated USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Agents can view their appointments" ON appointments;
CREATE POLICY "Agents can view their appointments" ON appointments FOR SELECT
  TO authenticated USING (
    agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Clients can create appointments" ON appointments;
CREATE POLICY "Clients can create appointments" ON appointments FOR INSERT
  TO authenticated WITH CHECK (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Agents can update their appointments" ON appointments;
CREATE POLICY "Agents can update their appointments" ON appointments FOR UPDATE
  TO authenticated USING (agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid()));

DROP POLICY IF EXISTS "Clients can update own appointments" ON appointments;
CREATE POLICY "Clients can update own appointments" ON appointments FOR UPDATE
  TO authenticated USING (client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid()));

-- RLS Policies for offers
DROP POLICY IF EXISTS "Clients can view own offers" ON offers;
CREATE POLICY "Clients can view own offers" ON offers FOR SELECT
  TO authenticated USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
    OR agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Clients can create offers" ON offers;
CREATE POLICY "Clients can create offers" ON offers FOR INSERT
  TO authenticated WITH CHECK (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Agents can update offers" ON offers;
CREATE POLICY "Agents can update offers" ON offers FOR UPDATE
  TO authenticated USING (agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid()));

-- RLS Policies for chat_sessions
DROP POLICY IF EXISTS "Users can view own chat sessions" ON chat_sessions;
CREATE POLICY "Users can view own chat sessions" ON chat_sessions FOR SELECT
  TO authenticated USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
    OR agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Clients can create chat sessions" ON chat_sessions;
CREATE POLICY "Clients can create chat sessions" ON chat_sessions FOR INSERT
  TO authenticated WITH CHECK (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Users can update own chat sessions" ON chat_sessions;
CREATE POLICY "Users can update own chat sessions" ON chat_sessions FOR UPDATE
  TO authenticated USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
    OR agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

-- RLS Policies for chat_messages
DROP POLICY IF EXISTS "Users can view messages in their sessions" ON chat_messages;
CREATE POLICY "Users can view messages in their sessions" ON chat_messages FOR SELECT
  TO authenticated USING (
    session_id IN (
      SELECT id FROM chat_sessions
      WHERE client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
         OR agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can insert messages in their sessions" ON chat_messages;
CREATE POLICY "Users can insert messages in their sessions" ON chat_messages FOR INSERT
  TO authenticated WITH CHECK (
    session_id IN (
      SELECT id FROM chat_sessions
      WHERE client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
         OR agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
    )
  );

-- RLS Policies for documents
DROP POLICY IF EXISTS "Users can view their documents" ON documents;
CREATE POLICY "Users can view their documents" ON documents FOR SELECT
  TO authenticated USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
    OR agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Users can create their documents" ON documents;
CREATE POLICY "Users can create their documents" ON documents FOR INSERT
  TO authenticated WITH CHECK (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
    OR agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Users can update their documents" ON documents;
CREATE POLICY "Users can update their documents" ON documents FOR UPDATE
  TO authenticated USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
    OR agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

-- RLS Policies for notifications
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT
  TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE
  TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "System can insert notifications" ON notifications;
CREATE POLICY "System can insert notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_properties_city ON properties(city);
CREATE INDEX IF NOT EXISTS idx_properties_province ON properties(province);
CREATE INDEX IF NOT EXISTS idx_properties_property_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price);
CREATE INDEX IF NOT EXISTS idx_properties_agent_id ON properties(agent_id);
CREATE INDEX IF NOT EXISTS idx_properties_agency_id ON properties(agency_id);

CREATE INDEX IF NOT EXISTS idx_agents_agency_id ON agents(agency_id);
CREATE INDEX IF NOT EXISTS idx_agents_profile_id ON agents(profile_id);

CREATE INDEX IF NOT EXISTS idx_clients_profile_id ON clients(profile_id);
CREATE INDEX IF NOT EXISTS idx_clients_agent_id ON clients(agent_id);

CREATE INDEX IF NOT EXISTS idx_appointments_client_id ON appointments(client_id);
CREATE INDEX IF NOT EXISTS idx_appointments_agent_id ON appointments(agent_id);
CREATE INDEX IF NOT EXISTS idx_appointments_property_id ON appointments(property_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date_time);