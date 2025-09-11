'use server';

import {
  suggestCodeImprovements,
  type SuggestCodeImprovementsOutput,
} from '@/ai/flows/ai-suggests-code-improvements';

export async function reviewCodeAction(
  code: string,
  language: string
): Promise<{ data: SuggestCodeImprovementsOutput | null; error: string | null }> {
  if (!code.trim()) {
    return { data: null, error: 'Code cannot be empty.' };
  }

  try {
    const result = await suggestCodeImprovements({ code, language });
    return { data: result, error: null };
  } catch (e) {
    console.error('Code review failed:', e);
    return {
      data: null,
      error: 'An unexpected error occurred during the review. Please try again.',
    };
  }
}
