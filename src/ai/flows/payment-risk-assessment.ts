'use server';

/**
 * @fileOverview Calculates the risk score associated with a payment transaction.
 *
 * - assessPaymentRisk - A function that calculates payment risk.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { transactionExamples } from './transaction-examples';
import { PaymentRiskInputSchema, PaymentRiskOutputSchema, type PaymentRiskInput, type PaymentRiskOutput } from './schemas';


export async function assessPaymentRisk(input: PaymentRiskInput): Promise<PaymentRiskOutput> {
  return assessPaymentRiskFlow(input);
}

const paymentRiskPrompt = ai.definePrompt({
  name: 'paymentRiskPrompt',
  input: {schema: PaymentRiskInputSchema},
  output: {schema: PaymentRiskOutputSchema},
  prompt: `You are a payment risk assessment expert. Given the details of a payment transaction, you will assess the risk associated with it and provide a risk score, contributing factors, and a recommendation to the user.

Analyze the provided transaction details and learn from the examples of legit and fraud transactions to determine a risk score from 0 (low risk) to 100 (high risk).

Here are some examples of transactions:
${transactionExamples.map(t => `- ${JSON.stringify(t)}`).join('\n')}


**Transaction to Assess:**
- Amount: {{{amount}}}
- Payment Method: {{{paymentMethod}}}
- Payee Identifier: {{{payeeIdentifier}}}
- Merchant Category: {{{merchantCategory}}}
- Is New Payee: {{{isNewPayee}}}
- Hour of Transaction: {{{transactionHour}}}
- Device Change: {{{deviceChange}}}

Consider all factors from the examples to determine the risk. High amounts, unusual hours, new payees, or device changes can increase risk.

Format your response as a JSON object with riskScore, riskFactors, and recommendation.`,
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
