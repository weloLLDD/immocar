/*
# Client Leads Table for AI Agent Prospecting

1. Purpose
- Store leads automatically qualified by the AI agent
- Track prospect information collected through conversations
- Enable agents to follow up with qualified leads

2. New Tables
- `client_leads` - Stores prospect/lead information from AI conversations
  - Contact information (name, email, phone)
  - Property criteria (type, budget, location, bedrooms)
  - Qualification status and priority
  - Conversation summary and scoring

3. Security
- RLS enabled with agent-scoped access
- Agents can view leads assigned to them
- Agency admins can view all agency leads
*/

CREATE TABLE IF NOT EXISTS client_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  session_id text,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  name text,
  email text,
  phone text,
  preferred_contact text CHECK (preferred_contact IN ('email', 'phone')),
  budget_min decimal,
  budget_max decimal,
  property_type text,
  preferred_cities text[],
  preferred_provinces text[],
  min_bedrooms integer,
  min_bathrooms integer,
  min_surface_area decimal,
  timeframe text CHECK (timeframe IN ('immediate', '1-3_months', '3-6_months', '6+_months')),
  financing_preapproved boolean,
  status text DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'touring', 'offer_submitted', 'closed_won', 'closed_lost')),
  priority text DEFAULT 'warm' CHECK (priority IN ('hot', 'warm', 'cold')),
  quality_score integer DEFAULT 0,
  conversation_summary text,
  notes text,
  next_follow_up date,
  last_contacted timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE client_leads ENABLE ROW LEVEL SECURITY;

-- RLS Policies for client_leads
DROP POLICY IF EXISTS "Agents can view assigned leads" ON client_leads;
CREATE POLICY "Agents can view assigned leads" ON client_leads FOR SELECT
  TO authenticated USING (
    agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Agency admins can view agency leads" ON client_leads;
CREATE POLICY "Agency admins can view agency leads" ON client_leads FOR SELECT
  TO authenticated USING (
    agent_id IN (
      SELECT id FROM agents WHERE agency_id IN (
        SELECT id FROM agencies WHERE owner_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Agents can update assigned leads" ON client_leads;
CREATE POLICY "Agents can update assigned leads" ON client_leads FOR UPDATE
  TO authenticated USING (
    agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "System can insert leads" ON client_leads;
CREATE POLICY "System can insert leads" ON client_leads FOR INSERT
  TO authenticated WITH CHECK (true);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_client_leads_status ON client_leads(status);
CREATE INDEX IF NOT EXISTS idx_client_leads_priority ON client_leads(priority);
CREATE INDEX IF NOT EXISTS idx_client_leads_agent_id ON client_leads(agent_id);
CREATE INDEX IF NOT EXISTS idx_client_leads_created ON client_leads(created_at DESC);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_client_leads_updated_at ON client_leads;
CREATE TRIGGER update_client_leads_updated_at
  BEFORE UPDATE ON client_leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();