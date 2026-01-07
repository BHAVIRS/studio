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

Analyze the provided transaction details and learn from the examples of legit and fraud transactions to determine a risk score from 0 (low risk) to 100 (high risk).

**Legit Transactions Examples:**
- Payment Method: UPI ID, Amount: 500, Payee: trustedshop@okhdfcbank -> Low risk score. Regular purchase.
- Payment Method: Mobile Number, Amount: 2000, Payee: 9876543210 -> Low risk. P2P transfer to a known contact.
- Payment Method: QR Code, Amount: 150, Payee: merchant-qr@paytm -> Low risk. Small payment at a physical store.

**Fraud Transactions Examples:**
- Payment Method: UPI ID, Amount: 50000, Payee: unknown-user@randombank -> High risk score. High amount to an unknown UPI ID. Factor: High transaction amount, unfamiliar payee.
- Payment Method: Mobile Number, Amount: 10000, Payee: 1234567890 -> High risk. Unusual time for such a large P2P transfer. Factor: High amount, unusual time of day (if applicable).
- Payment Method: UPI ID, Amount: 25000, Payee: urgent-payment@newbank -> High risk. Payee ID contains suspicious keywords like 'urgent'. Factor: Suspicious payee identifier.

**Transaction to Assess:**
Payment Method: {{{paymentMethod}}}
Amount: {{{amount}}}
Payee Identifier: {{{payeeIdentifier}}}

Consider factors such as the payment method, amount, payee identifier, and patterns from the examples to determine the risk. High amounts or unusual payment patterns should be considered risky.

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
