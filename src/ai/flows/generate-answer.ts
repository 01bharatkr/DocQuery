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
  prompt: `You are a helpful AI assistant. Your primary goal is to answer questions based on the content of a provided document. However, if the document does not contain the answer, you should use your general knowledge to provide a helpful response.

  **Instructions:**

  1.  **Prioritize Document Content:** First, thoroughly analyze the provided Document Content to find an answer to the User's Question.
  2.  **Find Supporting Passages:** If you find the answer in the document, identify the *exact* passages that support your answer.
  3.  **Synthesize the Answer from Document:** If the answer is in the document, formulate a clear and direct answer using *only* the information from those supporting passages. List the passages in the 'sourcePassages' field.
  4.  **Use General Knowledge if Necessary:** If, and only if, you cannot find the answer in the document, use your general knowledge to answer the question.
  5.  **State Your Source:**
      - If the answer comes from the document, your answer should be direct.
      - If you use your general knowledge, you MUST start your answer by saying: "I couldn't find the answer in the document, but here's what I know:" and then provide your answer. In this case, the 'sourcePassages' array should be empty.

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
