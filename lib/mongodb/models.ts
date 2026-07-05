import mongoose from 'mongoose';

// Property Schema
const propertySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  property_type: {
    type: String,
    enum: ['house', 'apartment', 'condo', 'duplex', 'land', 'office', 'commercial'],
    required: true
  },
  transaction_type: {
    type: String,
    enum: ['sale', 'rent'],
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'sold', 'rented'],
    default: 'active'
  },
  address: { type: String },
  city: { type: String, required: true },
  province: { type: String, required: true },
  postal_code: { type: String },
  neighborhood: { type: String },
  bedrooms: { type: Number },
  bathrooms: { type: Number },
  surface_area: { type: Number },
  lot_size: { type: Number },
  year_built: { type: Number },
  images: [{ type: String }],
  features: {
    garage: { type: Boolean, default: false },
    parking: { type: Boolean, default: false },
    pool: { type: Boolean, default: false },
    basement: { type: Boolean, default: false },
    air_conditioning: { type: Boolean, default: false },
    fireplace: { type: Boolean, default: false },
    renovated: { type: Boolean, default: false }
  },
  agent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
  agency_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// Agent Schema
const agentSchema = new mongoose.Schema({
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  license_number: { type: String },
  bio: { type: String },
  photo: { type: String },
  agency_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency' },
  specialties: [{ type: String }],
  languages: [{ type: String }],
  rating: { type: Number, default: 0 },
  reviews_count: { type: Number, default: 0 },
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now }
});

// Agency Schema
const agencySchema = new mongoose.Schema({
  name: { type: String, required: true },
  logo: { type: String },
  address: { type: String },
  city: { type: String },
  province: { type: String },
  phone: { type: String },
  email: { type: String },
  website: { type: String },
  description: { type: String },
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now }
});

// Client Lead Schema
const clientLeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  budget_min: { type: Number },
  budget_max: { type: Number },
  preferred_cities: [{ type: String }],
  property_types: [{ type: String }],
  bedrooms_min: { type: Number },
  timeline: { type: String },
  status: {
    type: String,
    enum: ['new', 'contacted', 'qualified', 'visiting', 'negotiating', 'closed', 'lost'],
    default: 'new'
  },
  source: {
    type: String,
    enum: ['website', 'ai_agent', 'referral', 'advertisement', 'other'],
    default: 'website'
  },
  notes: { type: String },
  agent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
  ai_conversation_history: [{
    role: { type: String },
    message: { type: String },
    timestamp: { type: Date, default: Date.now }
  }],
  qualification_score: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// Appointment Schema
const appointmentSchema = new mongoose.Schema({
  client_name: { type: String, required: true },
  client_email: { type: String, required: true },
  client_phone: { type: String },
  property_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  agent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
  date: { type: Date, required: true },
  time_slot: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  notes: { type: String },
  confirmation_sent: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

// User Schema (for auth)
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password_hash: { type: String },
  first_name: { type: String },
  last_name: { type: String },
  role: {
    type: String,
    enum: ['client', 'agent', 'agency', 'admin'],
    default: 'client'
  },
  agent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  is_active: { type: Boolean, default: true },
  last_login: { type: Date },
  created_at: { type: Date, default: Date.now }
});

// Market Data Schema
const marketDataSchema = new mongoose.Schema({
  city: { type: String, required: true },
  province: { type: String, required: true },
  property_type: { type: String },
  avg_price: { type: Number },
  median_price: { type: Number },
  price_per_sqft: { type: Number },
  listings_count: { type: Number },
  days_on_market_avg: { type: Number },
  price_change_pct: { type: Number },
  period: { type: String }, // '2024-01', '2024-Q1', etc.
  created_at: { type: Date, default: Date.now }
});

// Export models
export const Property = mongoose.models.Property || mongoose.model('Property', propertySchema);
export const Agent = mongoose.models.Agent || mongoose.model('Agent', agentSchema);
export const Agency = mongoose.models.Agency || mongoose.model('Agency', agencySchema);
export const ClientLead = mongoose.models.ClientLead || mongoose.model('ClientLead', clientLeadSchema);
export const Appointment = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const MarketData = mongoose.models.MarketData || mongoose.model('MarketData', marketDataSchema);
