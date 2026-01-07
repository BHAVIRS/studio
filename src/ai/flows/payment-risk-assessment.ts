'use server';

/**
 * @fileOverview Calculates the risk score associated with a payment transaction.
 *
 * - assessPaymentRisk - A function that calculates payment risk.
 * - PaymentRiskInput - The input type for the assessPaymentRisk function.
 * - PaymentRiskOutput - The return type for the assessPaymentRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PaymentRiskInputSchema = z.object({
  paymentMethod: z.enum(['QR Code', 'UPI ID', 'Mobile Number']).describe('The method used for initiating the payment.'),
  amount: z.number().describe('The amount to be paid.'),
  payeeIdentifier: z.string().describe('The UPI ID or mobile number of the payee.'),
});
export type PaymentRiskInput = z.infer<typeof PaymentRiskInputSchema>;

const PaymentRiskOutputSchema = z.object({
  riskScore: z.number().describe('The risk score associated with the payment transaction. Range: 0 (low risk) to 100 (high risk).'),
  riskFactors: z.array(z.string()).describe('The factors contributing to the risk score.'),
  recommendation: z.string().describe('A recommendation to the user based on the risk score.'),
});
export type PaymentRiskOutput = z.infer<typeof PaymentRiskOutputSchema>;

export async function assessPaymentRisk(input: PaymentRiskInput): Promise<PaymentRiskOutput> {
  return assessPaymentRiskFlow(input);
}

const paymentRiskPrompt = ai.definePrompt({
  name: 'paymentRiskPrompt',
  input: {schema: PaymentRiskInputSchema},
  output: {schema: PaymentRiskOutputSchema},
  prompt: `You are a payment risk assessment expert. Given the details of a payment transaction, you will assess the risk associated with it and provide a risk score, contributing factors, and a recommendation to the user.

Payment Method: {{{paymentMethod}}}
Amount: {{{amount}}}
Payee Identifier: {{{payeeIdentifier}}}

Consider factors such as the payment method, amount, and payee identifier to determine the risk. High amounts or unusual payment patterns should be considered risky.  The riskScore should be between 0 and 100.

Format your response as a JSON object.
`,
});

const assessPaymentRiskFlow = ai.defineFlow(
  {
    name: 'assessPaymentRiskFlow',
    inputSchema: PaymentRiskInputSchema,
    outputSchema: PaymentRiskOutputSchema,
  },
  async input => {
    const {output} = await paymentRiskPrompt(input);
    return output!;
  }
);
