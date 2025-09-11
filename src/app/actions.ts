'use server';

import {
  suggestCodeImprovements,
  type SuggestCodeImprovementsOutput,
} from '@/ai/flows/ai-suggests-code-improvements';
import {
  aiProvidesCodeExplanations,
  type AiProvidesCodeExplanationsOutput,
} from '@/ai/flows/ai-provides-code-explanations';
import {
  generateTestCases,
  type GenerateTestCasesOutput,
} from '@/ai/flows/ai-generates-test-cases';

export async function reviewCodeAction(
  code: string
): Promise<{ data: SuggestCodeImprovementsOutput | null; error: string | null }> {
  if (!code.trim()) {
    return { data: null, error: 'Code cannot be empty.' };
  }

  try {
    const result = await suggestCodeImprovements({ code });
    return { data: result, error: null };
  } catch (e) {
    console.error('Code review failed:', e);
    return {
      data: null,
      error: 'An unexpected error occurred during the review. Please try again.',
    };
  }
}

export async function explainCodeAction(
  code: string,
  suggestions?: string
): Promise<{ data: AiProvidesCodeExplanationsOutput | null; error: string | null }> {
  if (!code.trim()) {
    return { data: null, error: 'Code cannot be empty.' };
  }

  try {
    const result = await aiProvidesCodeExplanations({ code, suggestions });
    return { data: result, error: null };
  } catch (e) {
    console.error('Code explanation failed:', e);
    return {
      data: null,
      error: 'An unexpected error occurred while generating the explanation. Please try again.',
    };
  }
}

export async function generateTestsAction(
  code: string,
  language: string
): Promise<{ data: GenerateTestCasesOutput | null; error: string | null }> {
  if (!code.trim()) {
    return { data: null, error: 'Code cannot be empty.' };
  }

  try {
    const result = await generateTestCases({ code, language });
    return { data: result, error: null };
  } catch (e) {
    console.error('Test case generation failed:', e);
    return {
      data: null,
      error: 'An unexpected error occurred while generating test cases. Please try again.',
    };
  }
}
