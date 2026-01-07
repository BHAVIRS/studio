"use client";

import { useState } from "react";
import type { PaymentRiskOutput, PaymentRiskInput } from "@/ai/flows/schemas";
import PaymentForm from "@/components/payment-form";
import RiskAssessment from "@/components/risk-assessment";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { PaymentRiskInputSchema } from "@/ai/flows/schemas";

const FormSchema = PaymentRiskInputSchema.omit({
  transactionHour: true,
  isNewPayee: true,
  deviceChange: true,
});

type PaymentFormData = z.infer<typeof FormSchema>;


export default function Home() {
  const [step, setStep] = useState<"form" | "loading" | "assessment">("form");
  const [riskData, setRiskData] = useState<PaymentRiskOutput | null>(null);
  const [formData, setFormData] = useState<PaymentRiskInput | null>(null);
  const { toast } = useToast();

  const handleFormSubmit = async (data: PaymentFormData) => {
    setStep("loading");
    
    const augmentedData: PaymentRiskInput = {
      ...data,
      amount: Number(data.amount),
      payeeIdentifier: data.payeeIdentifier,
      transactionHour: new Date().getHours(),
      isNewPayee: true, 
      deviceChange: false,
    };
    
    setFormData(augmentedData);

    // Simulate API call and generate random score
    setTimeout(() => {
      const randomScore = Math.floor(Math.random() * 101);
      
      let recommendation = "Looks good. You can proceed with the payment.";
      let riskFactors = ["Low transaction amount"];
      if (randomScore > 75) {
        recommendation = "This transaction is highly suspicious. We strongly recommend you do not proceed.";
        riskFactors = ["High transaction amount", "Unusual time of day", "New payee"];
      } else if (randomScore > 40) {
        recommendation = "This transaction has some unusual signs. Please double-check the details before proceeding.";
        riskFactors = ["High transaction amount", "New payee"];
      }

      const simulatedResult: PaymentRiskOutput = {
        riskScore: randomScore,
        riskFactors: riskFactors,
        recommendation: recommendation,
      };

      setRiskData(simulatedResult);
      setStep("assessment");
    }, 1500);
  };

  const handleBack = () => {
    setRiskData(null);
    setStep("form");
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-md p-4">
        {step === "form" && (
            <div className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                <PaymentForm onSubmit={handleFormSubmit} />
            </div>
        )}

        {step === "loading" && (
          <div className="flex flex-col items-center justify-center gap-4 text-center h-96">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h2 className="text-2xl font-headline font-semibold text-foreground">Assessing Risk...</h2>
            <p className="text-muted-foreground">Please wait while we analyze your transaction.</p>
          </div>
        )}

        {step === "assessment" && riskData && formData && (
             <div className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                <RiskAssessment data={riskData} formData={formData} onBack={handleBack} />
             </div>
        )}
      </div>
    </main>
  );
}
