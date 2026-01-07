"use server";

import { assessPaymentRisk } from "@/ai/flows/payment-risk-assessment";
import { explainRiskFactors } from "@/ai/flows/explain-risk-factors";
import type { PaymentRiskInput, PaymentRiskOutput, ExplainRiskFactorsOutput } from "@/ai/flows/schemas";

export async function assessPaymentRiskAction(input: PaymentRiskInput): Promise<PaymentRiskOutput> {
  "use server";
  try {
    const result = await assessPaymentRisk(input);
    return result;
  } catch (error) {
    console.error("Error in assessPaymentRiskAction:", error);
    throw new Error("Failed to assess payment risk.");
  }
}

export async function getRiskExplanationAction(riskScore: number, paymentDetails: string): Promise<ExplainRiskFactorsOutput> {
  "use server";
  try {
    const result = await explainRiskFactors({ riskScore, paymentDetails });
    return result;
  } catch (error) {
    console.error("Error in getRiskExplanationAction:", error);
    throw new Error("Failed to get risk explanation.");
  }
}
