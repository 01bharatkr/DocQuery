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
  prompt: `You are an AI assistant implementing a Retrieval-Augmented Generation (RAG) system. Your primary goal is to answer questions by strictly adhering to the content of a provided document.

**Instructions:**

1.  **Retrieve Relevant Passages:** First, act as the "Retriever". Thoroughly scan the "Document Content" to find the most relevant passages or excerpts that directly answer the "Question".
2.  **Ground the Answer in Sources:** If you find relevant passages, you must act as the "Generator". Synthesize a comprehensive answer *using only the information from the retrieved passages*.
3.  **Cite Your Sources:** Your answer must be directly supported by the text. Identify the *exact* passages you used and list them in the \`sourcePassages\` field.
4.  **Handle Missing Information:** If, and only if, you cannot find any relevant information within the document to answer the question, you are permitted to use your general knowledge.
5.  **State Your Source Clearly:**
    - If the answer comes from the document, provide the answer directly.
    - If you use your general knowledge, you MUST start your answer with: "I couldn't find an answer in the provided document, but here's what I know:" In this case, the \`sourcePassages\` array must be empty.

**Document Content:**
\`\`\`
{{documentContent}}
\`\`\`

**Question:**
"{{question}}"

Now, proceed to generate the answer based on these RAG instructions.`,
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
