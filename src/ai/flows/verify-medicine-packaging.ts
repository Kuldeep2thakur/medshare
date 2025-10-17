'use server';

/**
 * @fileOverview Verifies the medicine packaging condition using an AI model.
 *
 * - verifyMedicinePackaging - A function that verifies the medicine packaging condition.
 * - VerifyMedicinePackagingInput - The input type for the verifyMedicinePackaging function.
 * - VerifyMedicinePackagingOutput - The return type for the verifyMedicinePackaging function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifyMedicinePackagingInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of the medicine packaging, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type VerifyMedicinePackagingInput = z.infer<
  typeof VerifyMedicinePackagingInputSchema
>;

const VerifyMedicinePackagingOutputSchema = z.object({
  isAcceptable: z
    .boolean()
    .describe(
      'Whether or not the medicine packaging is in acceptable condition for donation or sale.'
    ),
  reason: z
    .string()
    .describe(
      'The reason why the medicine packaging is or is not in acceptable condition.'
    ),
});
export type VerifyMedicinePackagingOutput = z.infer<
  typeof VerifyMedicinePackagingOutputSchema
>;

export async function verifyMedicinePackaging(
  input: VerifyMedicinePackagingInput
): Promise<VerifyMedicinePackagingOutput> {
  return verifyMedicinePackagingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifyMedicinePackagingPrompt',
  input: {schema: VerifyMedicinePackagingInputSchema},
  output: {schema: VerifyMedicinePackagingOutputSchema},
  prompt: `You are an expert in assessing the condition of medicine packaging.

You will analyze the provided photo of the medicine packaging and determine if it is in acceptable condition for donation or sale. Consider factors such as damage, tampering, and proper labeling.

Based on your analysis, determine whether the packaging is acceptable or not, and provide a detailed reason for your assessment.

Photo: {{media url=photoDataUri}}

Output a JSON object containing the \"isAcceptable\" boolean and a \"reason\" string.
`,
});

const verifyMedicinePackagingFlow = ai.defineFlow(
  {
    name: 'verifyMedicinePackagingFlow',
    inputSchema: VerifyMedicinePackagingInputSchema,
    outputSchema: VerifyMedicinePackagingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

