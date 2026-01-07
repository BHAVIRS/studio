import {z} from 'zod';

export const PaymentRiskInputSchema = z.object({
  amount: z.coerce.number().positive({ message: "Amount must be greater than 0" }),
  paymentMethod: z.enum(['QR Code', 'UPI ID', 'Mobile Number']),
  merchantCategory: z.string().optional().describe('Category of the merchant (e.g., "Dining", "Shopping").'),
  isNewPayee: z.boolean().describe('Is this a new payee for the user?'),
  transactionHour: z.number().int().min(0).max(23).describe('The hour of the day when the transaction is made (0-23).'),
  deviceChange: z.boolean().describe('Is the transaction from a new mobile device?'),
  payeeIdentifier: z.string().describe('The UPI ID or mobile number of the payee.'),
});

export type PaymentRiskInput = z.infer<typeof PaymentRiskInputSchema>;

export const PaymentRiskOutputSchema = z.object({
  riskScore: z.number().describe('The risk score associated with the payment transaction. Range: 0 (low risk) to 100 (high risk).'),
  riskFactors: z.array(z.string()).describe('The factors contributing to the risk score.'),
  recommendation: z.string().describe('A recommendation to the user based on the risk score.'),
});
export type PaymentRiskOutput = z.infer<typeof PaymentRiskOutputSchema>;


export const ExplainRiskFactorsInputSchema = z.object({
  riskScore: z.number().describe('The risk score to explain.'),
  paymentDetails: z
    .string()
    .describe('Details about the payment, such as payee and amount.'),
});
export type ExplainRiskFactorsInput = z.infer<typeof ExplainRiskFactorsInputSchema>;

export const ExplainRiskFactorsOutputSchema = z.object({
  explanation: z
    .string()
    .describe('An explanation of the factors contributing to the risk score.'),
});
export type ExplainRiskFactorsOutput = z.infer<typeof ExplainRiskFactorsOutputSchema>;
