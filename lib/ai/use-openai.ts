'use client';

import { useState, useCallback } from 'react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface OpenAIChatOptions {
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

interface OpenAIChatResult {
  message: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model?: string;
}

export function useOpenAIChat() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async (
    messages: ChatMessage[],
    options: OpenAIChatOptions = {}
  ): Promise<OpenAIChatResult | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Supabase configuration missing');
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/openai-chat`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages,
          model: options.model || 'gpt-4o-mini',
          maxTokens: options.maxTokens || 500,
          temperature: options.temperature || 0.7,
          context: options.context,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Request failed (${response.status})`);
      }

      const data = await response.json();
      return {
        message: data.message,
        usage: data.usage,
        model: data.model,
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    sendMessage,
    isLoading,
    error,
  };
}

// Property analysis with OpenAI
export function usePropertyAnalysis() {
  const { sendMessage, isLoading, error } = useOpenAIChat();

  const analyzeProperty = useCallback(async (
    propertyData: {
      title: string;
      price: number;
      city: string;
      propertyType: string;
      bedrooms?: number;
      bathrooms?: number;
      surfaceArea?: number;
      features?: string[];
    }
  ): Promise<string | null> => {
    const prompt = `Analyse cette propriete immobiliere et donne une evaluation concise:

**Propriete:** ${propertyData.title}
**Prix:** ${propertyData.price.toLocaleString('fr-CA')} $
**Type:** ${propertyData.propertyType}
**Ville:** ${propertyData.city}
**Chambres:** ${propertyData.bedrooms || 'N/A'}
**Salles de bain:** ${propertyData.bathrooms || 'N/A'}
**Surface:** ${propertyData.surfaceArea ? `${propertyData.surfaceArea} pi²` : 'N/A'}
**Caractéristiques:** ${propertyData.features?.join(', ') || 'N/A'}

Donne:
1. Une evaluation du prix (bon, moyen, élevé pour le marché)
2. Les points forts
3. Les points a verifier
4. Pour qui cette propriete est idéale`;

    const result = await sendMessage([{ role: 'user', content: prompt }], {
      maxTokens: 600,
      temperature: 0.6,
    });

    return result?.message || null;
  }, [sendMessage]);

  const generatePropertyDescription = useCallback(async (
    propertyData: {
      type: string;
      city: string;
      bedrooms?: number;
      bathrooms?: number;
      surfaceArea?: number;
      features?: string[];
      neighborhood?: string;
    }
  ): Promise<string | null> => {
    const prompt = `Genere une description immobiliere attractive en francais pour:

**Type:** ${propertyData.type}
**Ville:** ${propertyData.city}${propertyData.neighborhood ? `, ${propertyData.neighborhood}` : ''}
**Chambres:** ${propertyData.bedrooms || 'N/A'}
**Salles de bain:** ${propertyData.bathrooms || 'N/A'}
**Surface:** ${propertyData.surfaceArea ? `${propertyData.surfaceArea} pi²` : 'N/A'}
**Caractéristiques:** ${propertyData.features?.join(', ') || 'N/A'}

La description doit être professionnelle, engageante et mettre en valeur les atouts du bien. Environ 150-200 mots.`;

    const result = await sendMessage([{ role: 'user', content: prompt }], {
      maxTokens: 400,
      temperature: 0.8,
    });

    return result?.message || null;
  }, [sendMessage]);

  const estimateMortgage = useCallback(async (
    data: {
      price: number;
      downPayment: number;
      interestRate?: number;
      amortizationYears?: number;
    }
  ): Promise<string | null> => {
    const prompt = `Calcule et explique le financement pour cet achat immobilier:

**Prix d'achat:** ${data.price.toLocaleString('fr-CA')} $
**Mise de fond:** ${data.downPayment.toLocaleString('fr-CA')} $ (${((data.downPayment / data.price) * 100).toFixed(1)}%)
**Taux d'interet hypothecaire:** ${data.interestRate || 5.25}%
**Periode d'amortissement:** ${data.amortizationYears || 25} ans

Fournis:
1. Le montant du pret requis
2. Le versement mensuel estime
3. Les couts totaux d'interet sur la duree
4. Des conseils pour optimiser le financement`;

    const result = await sendMessage([{ role: 'user', content: prompt }], {
      maxTokens: 500,
      temperature: 0.5,
    });

    return result?.message || null;
  }, [sendMessage]);

  return {
    analyzeProperty,
    generatePropertyDescription,
    estimateMortgage,
    isLoading,
    error,
  };
}

// Market analysis
export function useMarketAnalysis() {
  const { sendMessage, isLoading, error } = useOpenAIChat();

  const getMarketInsights = useCallback(async (
    city: string,
    propertyType: string,
    budgetRange?: { min: number; max: number }
  ): Promise<string | null> => {
    const budgetText = budgetRange
      ? `**Budget:** ${budgetRange.min.toLocaleString('fr-CA')} $ - ${budgetRange.max.toLocaleString('fr-CA')} $`
      : '';

    const prompt = `Donne des insights sur le marche immobilier canadien pour:

**Ville:** ${city}
**Type de bien:** ${propertyType}
${budgetText}

Fournis:
1. Tendances actuelles du marche
2. Quartiers recommendes selon le budget
3. Conseils pour les acheteurs
4. Perspectives pour les 6-12 prochains mois`;

    const result = await sendMessage([{ role: 'user', content: prompt }], {
      maxTokens: 600,
      temperature: 0.6,
    });

    return result?.message || null;
  }, [sendMessage]);

  const getNeighborhoodInfo = useCallback(async (
    neighborhood: string,
    city: string
  ): Promise<string | null> => {
    const prompt = `Decris le quartier ${neighborhood} a ${city}:

Inclus:
1. Caracteristiques principales
2. Services a proximite (ecoles, transport, commerces)
3. Atouts pour les familles/couples/professionnels
4. Prix moyens des proprietes
5. Ambiance et style de vie`;

    const result = await sendMessage([{ role: 'user', content: prompt }], {
      maxTokens: 500,
      temperature: 0.6,
    });

    return result?.message || null;
  }, [sendMessage]);

  return {
    getMarketInsights,
    getNeighborhoodInfo,
    isLoading,
    error,
  };
}
