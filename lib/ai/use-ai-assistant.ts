'use client';

import { useState, useCallback } from 'react';

interface AIAssistantResult {
  success: boolean;
  result?: string;
  error?: string;
}

interface PropertyPreferences {
  budget_max?: number;
  budget_min?: number;
  city?: string;
  property_type?: string;
  bedrooms?: number;
  bathrooms?: number;
  features?: string[];
}

interface MortgageData {
  price: number;
  down_payment: number;
  interest_rate: number;
  amortization_years?: number;
  term_years?: number;
}

interface AppointmentData {
  client_name: string;
  client_email: string;
  preferred_date: string;
  preferred_time: string;
  property_id?: string;
  notes?: string;
}

interface MarketData {
  city?: string;
  property_type?: string;
  timeframe?: string;
}

export function useAIAssistant() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callAssistant = useCallback(async (
    action: 'recommend' | 'mortgage' | 'market' | 'appointment' | 'analyze',
    data: Record<string, unknown>
  ): Promise<AIAssistantResult | null> => {
    setLoading(true);
    setError(null);

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Supabase configuration missing');
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/ai-assistant`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, data }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Request failed (${response.status})`);
      }

      return await response.json();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Property recommendations
  const getRecommendations = useCallback(async (preferences: PropertyPreferences): Promise<string | null> => {
    const result = await callAssistant('recommend', preferences as unknown as Record<string, unknown>);
    return result?.result || null;
  }, [callAssistant]);

  // Mortgage calculation with AI analysis
  const calculateMortgage = useCallback(async (data: MortgageData): Promise<{
    result: string;
    calculations: {
      principal: number;
      monthlyPayment: number;
      totalInterest: number;
      totalPayment: number;
    };
  } | null> => {
    // Calculate locally first
    const principal = data.price - data.down_payment;
    const annualRate = data.interest_rate / 100;
    const monthlyRate = annualRate / 12;
    const numPayments = (data.amortization_years || 25) * 12;

    const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
      (Math.pow(1 + monthlyRate, numPayments) - 1);
    const totalInterest = (monthlyPayment * numPayments) - principal;
    const totalPayment = monthlyPayment * numPayments;

    // Get AI analysis
    const result = await callAssistant('mortgage', data as unknown as Record<string, unknown>);

    if (result?.result) {
      return {
        result: result.result,
        calculations: {
          principal,
          monthlyPayment,
          totalInterest,
          totalPayment,
        },
      };
    }
    return null;
  }, [callAssistant]);

  // Market analysis
  const analyzeMarket = useCallback(async (data: MarketData): Promise<string | null> => {
    const result = await callAssistant('market', data as unknown as Record<string, unknown>);
    return result?.result || null;
  }, [callAssistant]);

  // Schedule appointment
  const scheduleAppointment = useCallback(async (data: AppointmentData): Promise<string | null> => {
    const result = await callAssistant('appointment', data as unknown as Record<string, unknown>);
    return result?.result || null;
  }, [callAssistant]);

  // Analyze specific property
  const analyzeProperty = useCallback(async (propertyId: string): Promise<string | null> => {
    const result = await callAssistant('analyze', { property_id: propertyId });
    return result?.result || null;
  }, [callAssistant]);

  return {
    getRecommendations,
    calculateMortgage,
    analyzeMarket,
    scheduleAppointment,
    analyzeProperty,
    loading,
    error,
  };
}

// Separate hook for mortgage calculations (local, no AI)
export function useMortgageCalculator() {
  const calculate = useCallback((data: {
    price: number;
    downPayment: number;
    interestRate: number;
    amortizationYears: number;
    termYears?: number;
  }) => {
    const principal = data.price - data.downPayment;
    const annualRate = data.interestRate / 100;
    const monthlyRate = annualRate / 12;
    const numPayments = data.amortizationYears * 12;

    const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
      (Math.pow(1 + monthlyRate, numPayments) - 1);

    const totalInterest = (monthlyPayment * numPayments) - principal;
    const totalPayment = monthlyPayment * numPayments;

    // Calculate CMHC insurance if down payment < 20%
    const downPaymentPercent = (data.downPayment / data.price) * 100;
    let insuranceRate = 0;
    if (downPaymentPercent < 5) insuranceRate = 0.04;
    else if (downPaymentPercent < 10) insuranceRate = 0.031;
    else if (downPaymentPercent < 15) insuranceRate = 0.028;
    else if (downPaymentPercent < 20) insuranceRate = 0.024;

    const insurancePremium = principal * insuranceRate;
    const totalWithInsurance = principal + insurancePremium;

    // Qualification ratios (GDS and TDS)
    const annualIncome = monthlyPayment * 12 / 0.32; // Approximate required income (32% GDS)
    const propertyTax = data.price * 0.01 / 12; // Estimate 1% annual
    const heatingCost = 150; // Average monthly
    const gds = ((monthlyPayment + propertyTax + heatingCost) / (annualIncome / 12)) * 100;

    return {
      principal,
      monthlyPayment,
      totalInterest,
      totalPayment,
      insurancePremium,
      totalWithInsurance,
      estimatedRequiredIncome: annualIncome,
      gdsRatio: gds,
      breakdown: {
        principalAndInterest: monthlyPayment,
        propertyTax,
        heating: heatingCost,
      },
    };
  }, []);

  return { calculate };
}
