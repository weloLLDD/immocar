'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DollarSign,
  Percent,
  Calendar,
  Building2,
  TrendingUp,
  PiggyBank,
  AlertCircle,
  CheckCircle,
  Sparkles,
  Loader2,
  Calculator,
  Info,
} from 'lucide-react';
import { useMortgageCalculator } from '@/lib/ai/use-ai-assistant';
import { useOpenAIChat } from '@/lib/ai/use-openai';

interface MortgageResult {
  principal: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
  insurancePremium: number;
  totalWithInsurance: number;
  estimatedRequiredIncome: number;
  gdsRatio: number;
  breakdown: {
    principalAndInterest: number;
    propertyTax: number;
    heating: number;
  };
}

export function MortgageCalculator() {
  const [price, setPrice] = useState(500000);
  const [downPayment, setDownPayment] = useState(100000);
  const [interestRate, setInterestRate] = useState(5.25);
  const [amortization, setAmortization] = useState(25);
  const [result, setResult] = useState<MortgageResult | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);

  const { calculate } = useMortgageCalculator();
  const { sendMessage, isLoading: aiLoading } = useOpenAIChat();

  const handleCalculate = useCallback(() => {
    const calcResult = calculate({
      price,
      downPayment,
      interestRate,
      amortizationYears: amortization,
    });
    setResult(calcResult);
  }, [calculate, price, downPayment, interestRate, amortization]);

  const getAiAdvice = useCallback(async () => {
    if (!result) return;

    const prompt = `Analyse ce plan hypothecaire canadien et donne des conseils:
    - Prix: ${price.toLocaleString('fr-CA')} $
    - Mise de fond: ${downPayment.toLocaleString('fr-CA')} $ (${((downPayment / price) * 100).toFixed(1)}%)
    - Taux: ${interestRate}% sur ${amortization} ans
    - Versement mensuel: ${result.monthlyPayment.toFixed(2)} $
    - Total interets: ${result.totalInterest.toLocaleString('fr-CA')} $
    - Revenu requis estime: ${result.estimatedRequiredIncome.toLocaleString('fr-CA')} $

    Donne 3 conseils pour optimiser ce financement.`;

    const response = await sendMessage([{ role: 'user', content: prompt }], { maxTokens: 400 });
    if (response?.message) {
      setAiAdvice(response.message);
    }
  }, [result, price, downPayment, interestRate, amortization, sendMessage]);

  const downPaymentPercent = (downPayment / price) * 100;
  const needsInsurance = downPaymentPercent < 20;

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-teal-500" />
              Calculateur Hypothecaire
            </CardTitle>
            <CardDescription>
              Calculez vos versements mensuels et obtenez une analyse IA
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Property Price */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Prix de la propriete</Label>
                <Badge variant="secondary">{price.toLocaleString('fr-CA')} $</Badge>
              </div>
              <Slider
                value={[price]}
                onValueChange={([v]) => setPrice(v)}
                min={100000}
                max={2000000}
                step={10000}
                className="w-full"
              />
              <Input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="mt-2"
              />
            </div>

            {/* Down Payment */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Mise de fond</Label>
                <div className="flex items-center gap-2">
                  <Badge variant={needsInsurance ? "destructive" : "default"}>
                    {downPaymentPercent.toFixed(1)}%
                  </Badge>
                  {needsInsurance && (
                    <Badge variant="outline" className="text-amber-600">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Ass. req.
                    </Badge>
                  )}
                </div>
              </div>
              <Slider
                value={[downPayment]}
                onValueChange={([v]) => setDownPayment(v)}
                min={price * 0.05}
                max={price}
                step={5000}
                className="w-full"
              />
              <Input
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(Number(e.target.value))}
              />
            </div>

            {/* Interest Rate */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Taux d'interet annuel</Label>
                <Badge variant="secondary">{interestRate.toFixed(2)}%</Badge>
              </div>
              <Slider
                value={[interestRate * 100]}
                onValueChange={([v]) => setInterestRate(v / 100)}
                min={200}
                max={1000}
                step={5}
                className="w-full"
              />
              <Input
                type="number"
                step="0.01"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
              />
            </div>

            {/* Amortization */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Periode d'amortissement</Label>
                <Badge variant="secondary">{amortization} ans</Badge>
              </div>
              <Slider
                value={[amortization]}
                onValueChange={([v]) => setAmortization(v)}
                min={5}
                max={30}
                step={1}
                className="w-full"
              />
            </div>

            <Button className="w-full btn-primary" onClick={handleCalculate}>
              <Calculator className="h-4 w-4 mr-2" />
              Calculer
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-teal-500" />
              Resultats
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-4">
                {/* Monthly Payment - Big */}
                <div className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl p-6 text-white text-center">
                  <p className="text-sm opacity-90 mb-1">Versement mensuel</p>
                  <p className="text-4xl font-bold">
                    {result.monthlyPayment.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted rounded-lg p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <DollarSign className="h-4 w-4" />
                      Pret requis
                    </div>
                    <p className="text-xl font-semibold">{result.principal.toLocaleString('fr-CA')} $</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <PiggyBank className="h-4 w-4" />
                      Total interets
                    </div>
                    <p className="text-xl font-semibold">{result.totalInterest.toLocaleString('fr-CA')} $</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Percent className="h-4 w-4" />
                      Ratio GDS
                    </div>
                    <p className="text-xl font-semibold">{result.gdsRatio.toFixed(1)}%</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Building2 className="h-4 w-4" />
                      Revenu requis est.
                    </div>
                    <p className="text-xl font-semibold">{result.estimatedRequiredIncome.toLocaleString('fr-CA')} $</p>
                  </div>
                </div>

                {/* Insurance Warning */}
                {needsInsurance && result.insurancePremium > 0 && (
                  <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-amber-800 dark:text-amber-200">Assurance SCHL requise</p>
                      <p className="text-sm text-amber-700 dark:text-amber-300">
                        Prime: {result.insurancePremium.toLocaleString('fr-CA')} $
                        (ajoutee au pret hypothecaire)
                      </p>
                    </div>
                  </div>
                )}

                {/* Monthly Breakdown */}
                <div className="border-t pt-4">
                  <p className="text-sm font-medium mb-3">Decomposition mensuelle</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Capital + Interets</span>
                      <span>{result.breakdown.principalAndInterest.toFixed(2)} $</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Taxes municipales (est.)</span>
                      <span>{result.breakdown.propertyTax.toFixed(2)} $</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Chauffage (est.)</span>
                      <span>{result.breakdown.heating.toFixed(2)} $</span>
                    </div>
                    <div className="flex justify-between font-semibold pt-2 border-t">
                      <span>Total mensuel estime</span>
                      <span>{(result.monthlyPayment + result.breakdown.propertyTax + result.breakdown.heating).toFixed(2)} $</span>
                    </div>
                  </div>
                </div>

                {/* AI Advice Button */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={getAiAdvice}
                  disabled={aiLoading}
                >
                  {aiLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Obtenir des conseils IA
                </Button>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Entrez vos parametres et cliquez sur Calculer</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Advice */}
      {aiAdvice && (
        <Card className="border-purple-200 dark:border-purple-800">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              Conseils IA pour votre financement
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <div className="whitespace-pre-wrap">{aiAdvice}</div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
