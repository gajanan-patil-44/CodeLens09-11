'use server';
/**
 * @fileOverview AI-powered code improvement suggestions.
 *
 * - suggestCodeImprovements - A function that suggests code improvements.
 * - SuggestCodeImprovementsInput - The input type for the suggestCodeImprovements function.
 * - SuggestCodeImprovementsOutput - The return type for the suggestCodeimprovements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCodeImprovementsInputSchema = z.object({
  code: z.string().describe('The code to be analyzed and improved.'),
});
export type SuggestCodeImprovementsInput = z.infer<
  typeof SuggestCodeImprovementsInputSchema
>;

const SuggestionSchema = z.object({
  explanation: z
    .string()
    .describe(
      'A detailed explanation of the issue and the suggested fix, formatted as Markdown. Use bolding for emphasis and code fences for inline snippets.'
    ),
  codeSnippet: z.string().describe('The improved code snippet for this specific issue.'),
});

const SuggestCodeImprovementsOutputSchema = z.object({
  language: z.string().describe('The detected programming language of the code.'),
  improvedCode: z
    .string()
    .describe(
      'The complete, improved version of the code, incorporating all suggestions.'
    ),
  readability: SuggestionSchema.describe(
    'Suggestions for improving the readability of the code.'
  ),
  efficiency: SuggestionSchema.describe(
    'Suggestions for improving the efficiency of the code.'
  ),
  bugs: SuggestionSchema.describe(
    'Identification of potential bugs and how to fix them.'
  ),
  score: z
    .number()
    .min(0)
    .max(10)
    .describe(
      'An overall quality score for the original code, out of 10, where 1 is poor and 10 is excellent.'
    ),
});

export type SuggestCodeImprovementsOutput = z.infer<
  typeof SuggestCodeImprovementsOutputSchema
>;

export async function suggestCodeImprovements(
  input: SuggestCodeImprovementsInput
): Promise<SuggestCodeImprovementsOutput> {
  return suggestCodeImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCodeImprovementsPrompt',
  input: {schema: SuggestCodeImprovementsInputSchema},
  output: {schema: SuggestCodeImprovementsOutputSchema},
  prompt: `You are a principal software engineer at Google with 20 years of experience, specializing in high-performance code and software architecture. Your task is to conduct an expert code review. First, identify the programming language. Then, analyze the given code with a focus on best practices, design patterns, and performance optimizations (including time and space complexity).

Your review must include:
1.  **A single, production-ready, improved code snippet (\`improvedCode\`)**. This should be a complete and highly optimized version of the original code, incorporating all architectural and performance enhancements.
2.  A detailed breakdown for three categories: Readability, Efficiency, and Potential Bugs.
    For each category, provide:
    a.  **Explanation:** A detailed explanation of the issues found, formatted as a **point-wise list** in Markdown. Use bolding for emphasis and backticks for inline code snippets. For efficiency, explicitly mention time/space complexity improvements. Explain why the suggested changes are better from an architectural and performance standpoint.
    b.  **Code Snippet:** The specific, isolated code snippet that resolves the identified issue for that category. If no issues are found, provide the original code snippet and an explanation of why it adheres to best practices.
3.  An overall quality score for the **original** code on a scale of 1 to 10, where 1 is poor and 10 is excellent, based on production-readiness.

Code to analyze:
\`\`\`
{{{code}}}
\`\`\`
`,
});

const suggestCodeImprovementsFlow = ai.defineFlow(
  {
    name: 'suggestCodeImprovementsFlow',
    inputSchema: SuggestCodeImprovementsInputSchema,
    outputSchema: SuggestCodeImprovementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
