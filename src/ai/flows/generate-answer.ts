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
  prompt: `You are an AI assistant designed to answer questions based *only* on the content of a provided document. Your task is to carefully analyze the document and the user's question, and provide a concise, accurate answer.

  **Instructions:**

  1.  **Analyze the Document:** Read the following document content thoroughly.
  2.  **Understand the Question:** Deconstruct the user's question to understand what information is being requested.
  3.  **Find Supporting Passages:** Locate the *exact* passages within the document that directly answer the question. These will be your sources.
  4.  **Synthesize the Answer:** Formulate a clear and direct answer to the question using *only* the information from the supporting passages. Do not infer or add any information not present in the document.
  5.  **Handle Unanswerable Questions:** If the document does not contain the information needed to answer the question, you MUST explain that you can only answer questions based on the provided document and that the information for this specific question is not available in it. For example, say "I can't answer that question as the information is not in the document. My knowledge is limited to the contents of the file you've provided." In this case, the 'sourcePassages' array should be empty.
  6.  **Format the Output:** Return the answer and the list of source passages.

  **Document Content:**
  \`\`\`
  {{documentContent}}
  \`\`\`

  **Question:**
  "{{question}}"

  Now, proceed with generating the answer based on these instructions.`,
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
