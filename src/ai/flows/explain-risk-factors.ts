'use server';

/**
 * @fileOverview Explains the risk factors contributing to a risk score.
 *
 * - explainRiskFactors - A function that takes a risk score and payment details and returns an explanation of the risk factors.
 * - ExplainRiskFactorsInput - The input type for the explainRiskFactors function.
 * - ExplainRiskFactorsOutput - The return type for the explainRiskFactors function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainRiskFactorsInputSchema = z.object({
  riskScore: z.number().describe('The risk score to explain.'),
  paymentDetails: z
    .string()
    .describe('Details about the payment, such as payee and amount.'),
});
export type ExplainRiskFactorsInput = z.infer<typeof ExplainRiskFactorsInputSchema>;

const ExplainRiskFactorsOutputSchema = z.object({
  explanation: z
    .string()
    .describe('An explanation of the factors contributing to the risk score.'),
});
export type ExplainRiskFactorsOutput = z.infer<typeof ExplainRiskFactorsOutputSchema>;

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
