export interface ClientLead {
  id: string;
  client_id: string | null;
  session_id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  preferred_contact: 'email' | 'phone' | null;
  budget_min: number | null;
  budget_max: number | null;
  property_type: string | null;
  preferred_cities: string[];
  min_bedrooms: number | null;
  min_bathrooms: number | null;
  min_surface: number | null;
  timeframe: 'immediate' | '1-3_months' | '3-6_months' | '6+_months' | null;
  financing_preapproved: boolean | null;
  status: 'new' | 'contacted' | 'qualified' | 'touring' | 'offer_submitted' | 'closed_won' | 'closed_lost';
  priority: 'hot' | 'warm' | 'cold';
  agent_id: string | null;
  notes: string | null;
  conversation_summary: string | null;
  next_follow_up: string | null;
  quality_score: number;
  created_at: string;
  updated_at: string;
}

export interface LeadQualification {
  budgetQualified: boolean;
  timelineQualified: boolean;
  needsIdentifying: boolean;
  contactInfoCollected: boolean;
  readyForAgent: boolean;
  qualityScore: number;
  nextQuestion: string | null;
}

export const QUALIFICATION_QUESTIONS = {
  budget: {
    fr: "Quel est votre budget pour ce projet?",
    en: "What is your budget for this project?"
  },
  property_type: {
    fr: "Quel type de propriete recherchez-vous? (Maison, Condo, Appartement, Terrain)",
    en: "What type of property are you looking for? (House, Condo, Apartment, Land)"
  },
  location: {
    fr: "Dans quelle ville ou region souhaitez-vous acheter?",
    en: "In which city or region would you like to buy?"
  },
  bedrooms: {
    fr: "Combien de chambres avez-vous besoin?",
    en: "How many bedrooms do you need?"
  },
  financing: {
    fr: "Avez-vous une pre-approbation hypothecaire?",
    en: "Do you have a mortgage pre-approval?"
  },
  timeframe: {
    fr: "Quand prevoyez-vous d'acheter? (Immediatement, 1-3 mois, 3-6 mois, plus longtemps)",
    en: "When do you plan to buy? (Immediately, 1-3 months, 3-6 months, longer)"
  },
  contact: {
    fr: "Quel est le meilleur moyen de vous contacter? (Courriel ou telephone)",
    en: "What is the best way to contact you? (Email or phone)"
  },
  email: {
    fr: "Quel est votre courriel?",
    en: "What is your email address?"
  },
  phone: {
    fr: "Quel est votre numero de telephone?",
    en: "What is your phone number?"
  },
  name: {
    fr: "Comment vous appelez-vous?",
    en: "What is your name?"
  }
};

export const QUALIFICATION_WEIGHTS = {
  budget: 20,
  property_type: 15,
  location: 15,
  bedrooms: 10,
  financing: 15,
  timeframe: 10,
  contact_info: 15
};

export const PRIORITY_INDICATORS = {
  hot: [
    'immediatement', 'immediate', 'urgent', 'asap', 'maintenant', 'now', 'preapprove', 'pret a acheter'
  ],
  cold: [
    'plus tard', 'later', 'peut-etre', 'maybe', 'pas encore', 'not yet', 'reflechir', 'thinking'
  ]
};

export function calculateLeadQuality(lead: Partial<ClientLead>): number {
  let score = 0;

  if (lead.budget_max) score += QUALIFICATION_WEIGHTS.budget;
  if (lead.property_type) score += QUALIFICATION_WEIGHTS.property_type;
  if (lead.preferred_cities && lead.preferred_cities.length > 0) score += QUALIFICATION_WEIGHTS.location;
  if (lead.min_bedrooms) score += QUALIFICATION_WEIGHTS.bedrooms;
  if (lead.financing_preapproved !== null) score += QUALIFICATION_WEIGHTS.financing;
  if (lead.timeframe) score += QUALIFICATION_WEIGHTS.timeframe;
  if (lead.email || lead.phone) score += QUALIFICATION_WEIGHTS.contact_info;

  return score;
}

export function determinePriority(message: string): 'hot' | 'warm' | 'cold' {
  const lowerMessage = message.toLowerCase();

  for (const indicator of PRIORITY_INDICATORS.hot) {
    if (lowerMessage.includes(indicator)) return 'hot';
  }

  for (const indicator of PRIORITY_INDICATORS.cold) {
    if (lowerMessage.includes(indicator)) return 'cold';
  }

  return 'warm';
}

export function extractBudget(text: string): { min: number | null; max: number | null } {
  const patterns = [
    /(\d{1,3}(?:[\s,.]\d{3})*(?:\.\d{1,2})?)\s*[kK]\s*$/m,
    /(\d{1,3}(?:[\s,.]\d{3})*)\s*(?:dollars|\$)/gi,
    /entre\s+(\d+)\s*et\s+(\d+)/i,
    /entre\s+(\d+)\s*a\s+(\d+)/i,
    /between\s+(\d+)\s*and\s+(\d+)/i,
    /max\s*[:\-]?\s*(\d+)/i,
    /maximum\s*(\d+)/i,
    /jusqua\s*(\d+)/i,
    /sous\s*(\d+)/i,
    /under\s*(\d+)/i,
    /(\d{3,})\s*(?:k|000|\$)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      let value = parseFloat(match[1].replace(/[\s,.]/g, ''));
      if (match[0].toLowerCase().includes('k') && value < 1000) value *= 1000;
      if (value < 10000) value *= 1000;
      return { min: null, max: value };
    }
  }

  return { min: null, max: null };
}

export function extractCities(text: string): string[] {
  const cities: string[] = [];
  const cityPatterns = [
    /montreal|montreal|toronto|vancouver|ottawa|ottawa|calgary|edmonton|quebec|winnipeg|hamilton|laval|brampton|mississauga|surrey|burnaby|longueuil/gi
  ];

  for (const pattern of cityPatterns) {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach((m) => {
        const city = m.charAt(0).toUpperCase() + m.slice(1).toLowerCase();
        if (!cities.includes(city)) {
          cities.push(city);
        }
      });
    }
  }

  return cities;
}

export function extractBedrooms(text: string): number | null {
  const patterns = [
    /(\d+)\s*chambre/i,
    /(\d+)\s*beds/i,
    /(\d+)\s*bedrooms/i,
    /(\d+)\s*c[a-]c\b/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return parseInt(match[1], 10);
    }
  }

  return null;
}

export function extractPropertyType(text: string): string | null {
  const types = {
    house: ['maison', 'house', 'detached', 'detache'],
    condo: ['condo', 'condominium', 'copropriete'],
    apartment: ['appartement', 'apartment', 'flat', 'pied-a-terre'],
    duplex: ['duplex', 'triplex', 'fourplex'],
    land: ['terrain', 'land', 'lot', 'vacant'],
    commercial: ['commercial', 'bureau', 'office', 'commerce']
  };

  const lowerText = text.toLowerCase();

  for (const [type, keywords] of Object.entries(types)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        return type;
      }
    }
  }

  return null;
}

export function extractTimeframe(text: string): 'immediate' | '1-3_months' | '3-6_months' | '6+_months' | null {
  const lowerText = text.toLowerCase();

  if (/immediat|urgent|maintenant|asap|right away|this week|cette semaine/.test(lowerText)) {
    return 'immediate';
  }
  if (/1\s*[a\- ]?\s*3\s*mois|un\s*a\s*trois|next\s*month|mois\s*prochain/.test(lowerText)) {
    return '1-3_months';
  }
  if (/3\s*[a\- ]?\s*6\s*mois|trois\s*a\s*six|quelques\s*mois|few\s*months/.test(lowerText)) {
    return '3-6_months';
  }
  if (/6\s*\+?|\+?\s*mois|plus\s*tard|later|next\s*year|annee\s*prochaine/.test(lowerText)) {
    return '6+_months';
  }

  return null;
}

export function extractEmail(text: string): string | null {
  const match = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  return match ? match[0] : null;
}

export function extractPhone(text: string): string | null {
  const patterns = [
    /\(?(\d{3})\)?[\s.\-]?(\d{3})[\s.\-]?(\d{4})/,
    /(\d{3})[\s.\-]?(\d{3})[\s.\-]?(\d{4})/,
    /\+(\d{1,3})[\s.\-]?(\d{3})[\s.\-]?(\d{3})[\s.\-]?(\d{4})/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return match[0].replace(/\D/g, '');
    }
  }

  return null;
}

export function extractName(text: string): string | null {
  const patterns = [
    /(?:je m'appelle|my name is|moi c'est|je suis)\s+([A-Z][a-z]+)/i,
    /(?:appelle|name|nom)\s*[:;]?\s*([A-Z][a-z]+)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}
