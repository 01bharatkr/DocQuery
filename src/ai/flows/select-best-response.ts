'use server';

/**
 * @fileOverview An AI agent that selects the best response from a list of AI-generated responses.
 *
 * - selectBestResponse - A function that handles the selection of the best response.
 * - SelectBestResponseInput - The input type for the selectBestResponse function.
 * - SelectBestResponseOutput - The return type for the selectBestResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SelectBestResponseInputSchema = z.object({
  responses: z
    .array(z.string())
    .describe('An array of AI-generated responses to a user question.'),
  question: z.string().describe('The user question that the responses are answering.'),
});
export type SelectBestResponseInput = z.infer<typeof SelectBestResponseInputSchema>;

const SelectBestResponseOutputSchema = z.object({
  bestResponse: z.string().describe('The best response selected from the list of responses.'),
  reason: z
    .string()
    .describe('The reason why the response was selected as the best response.'),
});
export type SelectBestResponseOutput = z.infer<typeof SelectBestResponseOutputSchema>;

export async function selectBestResponse(
  input: SelectBestResponseInput
): Promise<SelectBestResponseOutput> {
  return selectBestResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'selectBestResponsePrompt',
  input: {schema: SelectBestResponseInputSchema},
  output: {schema: SelectBestResponseOutputSchema},
  prompt: `You are an expert AI response selector. You will be given a list of AI-generated responses to a user question. You will select the best response from the list, and provide a reason why you selected that response.

Question: {{{question}}}

Responses:
{{#each responses}}
- {{{this}}}
{{/each}}
`,
});

const selectBestResponseFlow = ai.defineFlow(
  {
    name: 'selectBestResponseFlow',
    inputSchema: SelectBestResponseInputSchema,
    outputSchema: SelectBestResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
