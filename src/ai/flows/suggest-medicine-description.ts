'use server';

/**
 * @fileOverview An AI agent that suggests a medicine description based on the medicine name.
 *
 * - suggestMedicineDescription - A function that generates a medicine description.
 * - SuggestMedicineDescriptionInput - The input type for the suggestMedicineDescription function.
 * - SuggestMedicineDescriptionOutput - The return type for the suggestMedicineDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMedicineDescriptionInputSchema = z.object({
  medicineName: z.string().describe('The name of the medicine.'),
});
export type SuggestMedicineDescriptionInput = z.infer<typeof SuggestMedicineDescriptionInputSchema>;

const SuggestMedicineDescriptionOutputSchema = z.object({
  description: z.string().describe('A suggested description for the medicine.'),
});
export type SuggestMedicineDescriptionOutput = z.infer<typeof SuggestMedicineDescriptionOutputSchema>;

export async function suggestMedicineDescription(
  input: SuggestMedicineDescriptionInput
): Promise<SuggestMedicineDescriptionOutput> {
  return suggestMedicineDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMedicineDescriptionPrompt',
  input: {schema: SuggestMedicineDescriptionInputSchema},
  output: {schema: SuggestMedicineDescriptionOutputSchema},
  prompt: `You are a helpful assistant that generates a description for a medicine based on its name.

  Medicine Name: {{{medicineName}}}

  Description:`,
});

const suggestMedicineDescriptionFlow = ai.defineFlow(
  {
    name: 'suggestMedicineDescriptionFlow',
    inputSchema: SuggestMedicineDescriptionInputSchema,
    outputSchema: SuggestMedicineDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
