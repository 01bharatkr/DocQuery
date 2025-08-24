'use server';

import { generateAnswer } from '@/ai/flows/generate-answer';
import type { GenerateAnswerOutput } from '@/ai/flows/generate-answer';

export async function submitQuestion(
  documentContent: string,
  question: string
): Promise<GenerateAnswerOutput> {
  if (!documentContent || !question) {
    throw new Error('Document content and question are required.');
  }

  try {
    const result = await generateAnswer({ documentContent, question });
    return result;
  } catch (error) {
    console.error('Error generating answer:', error);
    // In a real app, you might want to log this error to a monitoring service.
    throw new Error('Failed to get an answer from the AI. Please try again later.');
  }
}
