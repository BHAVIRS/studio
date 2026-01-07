'use server';

/**
 * @fileOverview Explains the risk factors contributing to a risk score.
 *
 * - explainRiskFactors - A function that takes a risk score and payment details and returns an explanation of the risk factors.
 */

import {ai} from '@/ai/genkit';
import { ExplainRiskFactorsInputSchema, ExplainRiskFactorsOutputSchema, type ExplainRiskFactorsInput, type ExplainRiskFactorsOutput } from './schemas';


export async function explainRiskFactors(
  input: ExplainRiskFactorsInput
): Promise<ExplainRiskFactorsOutput> {
  return explainRiskFactorsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainRiskFactorsPrompt',
  input: {schema: ExplainRiskFactorsInputSchema},
  output: {schema: ExplainRiskFactorsOutputSchema},
  prompt: `You are an expert in fraud detection and risk assessment.

You will receive a risk score and details about a payment. Your task is to explain the factors that might be contributing to the risk score, so the user can better assess the potential risks.

Risk Score: {{riskScore}}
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
