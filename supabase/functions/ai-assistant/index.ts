import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AIRequest {
  action: 'recommend' | 'mortgage' | 'market' | 'appointment' | 'analyze';
  data: Record<string, unknown>;
  messages?: Array<{ role: string; content: string }>;
}

// Initialize Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseKey);

// OpenAI call helper
async function callOpenAI(prompt: string, systemPrompt: string, maxTokens = 500): Promise<string> {
  const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
  if (!openaiApiKey) throw new Error("OpenAI API key not configured");

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${openaiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "OpenAI API error");
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "";
}

// Property recommendation engine
async function getPropertyRecommendations(preferences: Record<string, unknown>): Promise<string> {
  const { budget_max, budget_min, city, property_type, bedrooms, bathrooms, features } = preferences;

  // Build query
  let query = supabase
    .from("properties")
    .select("id, title, price, city, province, property_type, bedrooms, bathrooms, surface_area, images, neighborhood")
    .eq("status", "active")
    .limit(10);

  if (budget_max) query = query.lte("price", budget_max);
  if (budget_min) query = query.gte("price", budget_min);
  if (city) query = query.ilike("city", `%${city}%`);
  if (property_type) query = query.eq("property_type", property_type);
  if (bedrooms) query = query.gte("bedrooms", bedrooms);
  if (bathrooms) query = query.gte("bathrooms", bathrooms);

  const { data: properties, error } = await query;

  if (error || !properties || properties.length === 0) {
    return "Aucune propriete ne correspond a vos criteres. Essayez d'elargir votre recherche.";
  }

  const prompt = `En tant qu'expert immobilier, analyse ces proprietes et recommande les 3 meilleures options:

  Preferences client:
  - Budget: ${budget_min?.toLocaleString() || '0'}$ - ${budget_max?.toLocaleString() || 'illimite'}$
  - Ville: ${city || 'Toutes'}
  - Type: ${property_type || 'Tous'}
  - Chambres: ${bedrooms || 'Peu importe'}
  - Caracteristiques: ${features?.join(', ') || 'Aucune preference'}

  Proprietes trouvees:
  ${JSON.stringify(properties, null, 2)}

  Pour chaque recommandation:
  1. Explique pourquoi elle correspond aux besoins
  2. Mentionne les points forts
  3. Note sur 10 (score de pertinence)
  4. Donne un conseil de negotiation`;

  return await callOpenAI(prompt, "Tu es un expert immobilier canadien. Reponds en francais de maniere professionnelle et concise.", 800);
}

// Mortgage calculator with AI analysis
async function calculateMortgage(data: Record<string, unknown>): Promise<string> {
  const { price, down_payment, interest_rate, amortization_years, term_years } = data;

  const principal = Number(price) - Number(down_payment);
  const annualRate = Number(interest_rate) / 100;
  const monthlyRate = annualRate / 12;
  const numPayments = Number(amortization_years || 25) * 12;

  // Calculate monthly payment using standard formula
  const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1);

  const totalInterest = (monthlyPayment * numPayments) - principal;
  const totalPayment = monthlyPayment * numPayments;

  const prompt = `Analyse ce plan de financement hypothecaire:

  - Prix d'achat: ${Number(price).toLocaleString('fr-CA')} $
  - Mise de fond: ${Number(down_payment).toLocaleString('fr-CA')} $ (${((Number(down_payment) / Number(price)) * 100).toFixed(1)}%)
  - Taux d'interet: ${interest_rate}% sur ${term_years || 5} ans
  - Amortissement: ${amortization_years || 25} ans

  Resultats calcules:
  - Pret requis: ${principal.toLocaleString('fr-CA')} $
  - Versement mensuel: ${monthlyPayment.toFixed(2)} $
  - Total des interets sur ${amortization_years || 25} ans: ${totalInterest.toLocaleString('fr-CA')} $
  - Cout total du pret: ${totalPayment.toLocaleString('fr-CA')} $

  Fournis:
  1. Analyse de la capacite de remboursement
  2. Conseils pour optimiser le financement
  3. Estimation des frais supplementaires (taxes, assurance, notaire)
  4. Strategies pour reduire les interets
  5. Points de vigilance`;

  return await callOpenAI(prompt, "Tu es un expert en financement hypothecaire canadien. Reponds en francais avec des conseils pratiques.", 600);
}

// Market analysis
async function analyzeMarket(data: Record<string, unknown>): Promise<string> {
  const { city, property_type, timeframe } = data;

  // Fetch recent properties for analysis
  const { data: properties } = await supabase
    .from("properties")
    .select("price, city, property_type, bedrooms, created_at")
    .ilike("city", `%${city || ''}%`)
    .gte("created_at", new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
    .limit(100);

  const avgPrice = properties?.reduce((sum, p) => sum + p.price, 0) / (properties?.length || 1) || 0;
  const minPrice = Math.min(...(properties?.map(p => p.price) || [0]));
  const maxPrice = Math.max(...(properties?.map(p => p.price) || [0]));

  const prompt = `Analyse le marche immobilier canadien:

  - Ville: ${city || 'Canada'}
  - Type de bien: ${property_type || 'Tous'}
  - Periode: dernier 3 mois

  Donnees du marche:
  - Proprietes analysees: ${properties?.length || 0}
  - Prix moyen: ${avgPrice.toLocaleString('fr-CA')} $
  - Prix minimum: ${minPrice.toLocaleString('fr-CA')} $
  - Prix maximum: ${maxPrice.toLocaleString('fr-CA')} $

  Fournis une analyse complete:
  1. Tendances actuelles du marche
  2. Evolution des prix (a la hausse/baisse)
  3. Meilleurs quartiers pour investir
  4. Conseils pour acheteurs
  5. Perspectives pour les 6-12 prochains mois
  6. Facteurs economiques a surveiller`;

  return await callOpenAI(prompt, "Tu es un analyste immobilier expert du marche canadien. Reponds en francais avec des insights actionnables.", 700);
}

// Appointment scheduling with AI
async function scheduleAppointment(data: Record<string, unknown>): Promise<string> {
  const { client_name, client_email, preferred_date, preferred_time, property_id, notes } = data;

  // Get property details if property_id provided
  let propertyInfo = "";
  if (property_id) {
    const { data: property } = await supabase
      .from("properties")
      .select("title, city, price, address")
      .eq("id", property_id)
      .single();

    if (property) {
      propertyInfo = `Propriete: ${property.title} a ${property.city} (${property.price.toLocaleString('fr-CA')} $)`;
    }
  }

  const prompt = `Prepare un resume pour une prise de rendez-vous:

  Client: ${client_name}
  Email: ${client_email}
  Date souhaitee: ${preferred_date}
  Heure souhaitee: ${preferred_time}
  ${propertyInfo}
  Notes: ${notes || 'Aucune'}

  Genere:
  1. Message de confirmation professionnel
  2. Liste de documents a apporter
  3. Questions a preparer pour la visite
  4. Conseil pour le client`;

  return await callOpenAI(prompt, "Tu es un assistant immobilier professionnel. Reponds en francais de maniere chaleureuse et professionnelle.", 400);
}

// Property analysis for a specific listing
async function analyzeProperty(properties: Record<string, unknown>): Promise<string> {
  const { property_id } = properties;

  const { data: property } = await supabase
    .from("properties")
    .select("*")
    .eq("id", property_id)
    .single();

  if (!property) {
    return "Propriete non trouvee.";
  }

  // Get comparable properties
  const { data: comparables } = await supabase
    .from("properties")
    .select("price, surface_area, bedrooms, city")
    .eq("city", property.city)
    .eq("property_type", property.property_type)
    .neq("id", property_id)
    .limit(10);

  const avgCompPrice = comparables?.reduce((sum, p) => sum + p.price, 0) / (comparables?.length || 1) || 0;
  const pricePerSqm = property.price / (property.surface_area || 1);
  const avgCompPerSqm = avgCompPrice / (comparables?.[0]?.surface_area || 1);

  const prompt = `Analyse cette propriete en detail:

  Propriete:
  ${JSON.stringify(property, null, 2)}

  Comparables dans la meme ville:
  - Prix moyen: ${avgCompPrice.toLocaleString('fr-CA')} $
  - Prix/m² moyen: ${avgCompPerSqm.toFixed(0)} $
  - Prix/m² de cette propriete: ${pricePerSqm.toFixed(0)} $

  Fournis une analyse complete:
  1. Evaluation du prix (surestime, juste, bonne affaire)
  2. Points forts de la propriete
  3. Points faibles / a verifier
  4. Potentiel de plus-value
  5. Profil d'acheteur ideal
  6. Strategie de negociation
  7. Questions a poser au vendeur`;

  return await callOpenAI(prompt, "Tu es un expert en evaluation immobiliere canadienne. Reponds en francais avec analyse detaillee.", 800);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body: AIRequest = await req.json();
    let result: string;

    switch (body.action) {
      case "recommend":
        result = await getPropertyRecommendations(body.data);
        break;
      case "mortgage":
        result = await calculateMortgage(body.data);
        break;
      case "market":
        result = await analyzeMarket(body.data);
        break;
      case "appointment":
        result = await scheduleAppointment(body.data);
        break;
      case "analyze":
        result = await analyzeProperty(body.data);
        break;
      default:
        throw new Error("Action non reconnue");
    }

    return new Response(
      JSON.stringify({ success: true, result }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (err) {
    console.error("Edge function error:", err);
    return new Response(
      JSON.stringify({ success: false, error: err.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
