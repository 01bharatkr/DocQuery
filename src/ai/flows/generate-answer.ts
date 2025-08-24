'use server';
/**
 * @fileOverview A flow to generate answers to questions based on the content of an uploaded document.
 *
 * - generateAnswer - A function that generates answers to questions based on the document content.
 * - GenerateAnswerInput - The input type for the generateAnswer function.
 * - GenerateAnswerOutput - The return type for the generateAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAnswerInputSchema = z.object({
  documentContent: z.string().describe('The content of the uploaded document.'),
  question: z.string().describe('The question to be answered based on the document content.'),
});
export type GenerateAnswerInput = z.infer<typeof GenerateAnswerInputSchema>;

const GenerateAnswerOutputSchema = z.object({
  answer: z.string().describe('The AI-generated answer to the question.'),
  sourcePassages: z.array(z.string()).describe('The specific passages from the document used to generate the answer.'),
});
export type GenerateAnswerOutput = z.infer<typeof GenerateAnswerOutputSchema>;

export async function generateAnswer(input: GenerateAnswerInput): Promise<GenerateAnswerOutput> {
  return generateAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAnswerPrompt',
  input: {schema: GenerateAnswerInputSchema},
  output: {schema: GenerateAnswerOutputSchema},
  prompt: `You are an AI assistant that answers questions based on the content of a document.

  Document Content:
  {{documentContent}}

  Question:
  {{question}}

  Answer the question using only the information provided in the document content.
  Provide specific source passages from the document that support your answer.
  If the document does not contain the answer, respond that you cannot answer the question based on the provided content.  List the source passages as a bulleted list. If the question cannot be answered from the content, the sourcePassages array should be empty.
  `,
});

const generateAnswerFlow = ai.defineFlow(
  {
    name: 'generateAnswerFlow',
    inputSchema: GenerateAnswerInputSchema,
    outputSchema: GenerateAnswerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
