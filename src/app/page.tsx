"use client";

import { useState } from "react";
import type { PaymentRiskOutput, PaymentRiskInput } from "@/ai/flows/schemas";
import PaymentForm from "@/components/payment-form";
import RiskAssessment from "@/components/risk-assessment";
import { assessPaymentRiskAction } from "@/app/actions";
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
    
    // In a real app, you would determine these values based on user history and device data.
    // For this prototype, we'll use default values.
    const augmentedData: PaymentRiskInput = {
      ...data,
      amount: Number(data.amount), // Ensure amount is a number
      transactionHour: new Date().getHours(),
      isNewPayee: true, // Defaulting to true as we don't have payment history
      deviceChange: false, // Defaulting to false as we don't have device history
    };
    setFormData(augmentedData);
    
    try {
      const result = await assessPaymentRiskAction(augmentedData);
      if (result) {
        setRiskData(result);
        setStep("assessment");
      } else {
        toast({
            title: "Error",
            description: "Could not assess risk. Please try again.",
            variant: "destructive"
        })
        setStep("form");
      }
    } catch (error) {
      console.error("Failed to assess risk:", error);
      toast({
            title: "Error",
            description: "Could not assess risk. Please try again.",
            variant: "destructive"
        })
      setStep("form");
    }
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
