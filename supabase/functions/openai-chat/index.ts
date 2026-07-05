import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
  context?: {
    propertyType?: string;
    budget?: number;
    cities?: string[];
    bedrooms?: number;
    timeframe?: string;
    financing?: boolean;
  };
}

const SYSTEM_PROMPT = `Tu es un assistant immobilier expert pour ImmoCan, une plateforme immobiliere canadienne. Tu aides les clients a trouver leur bien immobilier ideal.

Tu parles principalement en francais, mais tu peux aussi repondre en anglais si le client prefere.

Tes capacites:
- Aider les clients a preciser leurs criteres de recherche
- Expliquer les procedures d'achat immobilier au Canada
- Donner des estimations approximatives de couts (hypoteque, taxes, frais)
- Recommander des quartiers selon le budget et les preferences
- Repondre aux questions sur le marche immobilier canadien

Ton approche:
1. Pose des questions progressives pour bien comprendre les besoins
2. Sois chaleureux et professionnel
3. Fournis des informations precisees et utiles
4. Guide le client etape par etape
5. Quand tu as assez d'informations, propose des pistes concrètes

Informations importantes a collecter:
- Type de bien (maison, condo, appartement, duplex, terrain)
- Localisation desiree (ville, quartier)
- Budget (minimum et maximum)
- Nombre de chambres
- Delai d'achat (immediat, 1-3 mois, 3-6 mois, plus long)
- Pre-approbation hypothecaire

Quand le client te donne des informations, confirme-le et passe a la question suivante logique.

Format tes reponses de maniere claire avec des retours a la ligne. Utilise des listes a puces quand c'est pertinent.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");

    if (!openaiApiKey) {
      return new Response(
        JSON.stringify({ error: "OpenAI API key not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body: ChatRequest = await req.json();
    const { messages, model = "gpt-4o-mini", maxTokens = 500, temperature = 0.7, context } = body;

    // Build context-aware system prompt
    let systemPrompt = SYSTEM_PROMPT;

    if (context) {
      const contextParts: string[] = ["\n\nInformations deja collectees sur ce client:"];

      if (context.propertyType) contextParts.push(`- Type de bien recherche: ${context.propertyType}`);
      if (context.budget) contextParts.push(`- Budget maximum: ${context.budget.toLocaleString()} $`);
      if (context.cities && context.cities.length > 0) contextParts.push(`- Villes preferees: ${context.cities.join(", ")}`);
      if (context.bedrooms) contextParts.push(`- Minimum ${context.bedrooms} chambres`);
      if (context.timeframe) contextParts.push(`- Delai: ${context.timeframe}`);
      if (context.financing !== undefined) contextParts.push(`- Pre-approbation: ${context.financing ? "Oui" : "Non"}`);

      systemPrompt += contextParts.join("\n");
    }

    const openaiMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages.map(m => ({
        role: m.role,
        content: m.content
      }))
    ];

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: openaiMessages,
        max_tokens: maxTokens,
        temperature,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("OpenAI API error:", error);
      return new Response(
        JSON.stringify({ error: error.error?.message || "OpenAI API error" }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();

    return new Response(
      JSON.stringify({
        message: data.choices[0]?.message?.content || "",
        usage: data.usage,
        model: data.model,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (err) {
    console.error("Edge function error:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
