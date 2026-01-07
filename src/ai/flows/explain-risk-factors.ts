'use server';

/**
 * @fileOverview Explains the factors contributing to a trust score.
 *
 * - explainRiskFactors - A function that takes a trust score and payment details and returns an explanation of the contributing factors.
 */

import {ai} from '@/ai/genkit';
import { ExplainRiskFactorsInputSchema, ExplainRiskFactorsOutputSchema, type ExplainRiskFactorsInput, type ExplainRiskFactorsOutput } from './schemas';


export async function explainRiskFactors(
  input: ExplainRiskFactorsInput
): Promise<ExplainRiskFactorsOutput> {
  return explainRiskFactorsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainTrustFactorsPrompt',
  input: {schema: ExplainRiskFactorsInputSchema},
  output: {schema: ExplainRiskFactorsOutputSchema},
  prompt: `You are an expert in fraud detection and trust assessment.

You will receive a trust score (where 100 is maximum trust) and details about a payment. Your task is to explain the factors that are contributing to this trust score, helping the user understand why the transaction is considered safe or unsafe.

Trust Score: {{riskScore}}
Payment Details: {{paymentDetails}}

Explanation:`,
});

const explainRiskFactorsFlow = ai.defineFlow(
  {
    name: 'explainRiskFactorsFlow',
    inputSchema: ExplainRiskFactorsInputSchema,
    outputSchema: ExplainRiskFactorsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
