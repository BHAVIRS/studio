'use server';

/**
 * @fileOverview Calculates the trust score associated with a payment transaction.
 *
 * - assessPaymentRisk - A function that calculates payment trust.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { transactionExamples } from './transaction-examples';
import { PaymentRiskInputSchema, PaymentRiskOutputSchema, type PaymentRiskInput, type PaymentRiskOutput } from './schemas';


export async function assessPaymentRisk(input: PaymentRiskInput): Promise<PaymentRiskOutput> {
  return assessPaymentRiskFlow(input);
}

const paymentRiskPrompt = ai.definePrompt({
  name: 'paymentTrustPrompt',
  input: {schema: PaymentRiskInputSchema},
  output: {schema: PaymentRiskOutputSchema},
  prompt: `You are a payment trust assessment expert. Given the details of a payment transaction, you will assess the trust associated with it and provide a trust score, contributing factors, and a recommendation to the user.

Analyze the provided transaction details and learn from the examples of legit and fraud transactions to determine a trust score from 0 (low trust) to 100 (high trust). A high score means the transaction is safe.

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

Consider all factors from the examples to determine the trust score. High amounts, unusual hours, new payees, or device changes can lower the trust score.

Format your response as a JSON object with riskScore (representing the trust score), riskFactors (the contributing factors), and recommendation.`,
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
