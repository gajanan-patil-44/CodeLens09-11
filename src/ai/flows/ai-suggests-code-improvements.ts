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
    .describe('A detailed explanation of the issue and the suggested fix.'),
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
  prompt: `You are an expert software architect and code reviewer. Your task is to first identify the programming language of the code provided. Then, analyze the given code and provide a comprehensive review.

The review should include:
1.  **A single, complete, improved code snippet (\`improvedCode\`)** that incorporates all the necessary fixes for readability, efficiency, and bugs. This should be a fully functional and optimized version of the original code.
2.  A detailed breakdown for three categories: Readability, Efficiency, and Potential Bugs.
    For each category, provide:
    a.  **Explanation:** A detailed explanation of the issues found and why the suggested changes are better.
    b.  **Code Snippet:** The specific, isolated code snippet that resolves the identified issue for that category. If no issues are found in a category, provide the original code snippet and an explanation of why it's already good.
3.  An overall quality score for the **original** code on a scale of 1 to 10, where 1 is poor and 10 is excellent.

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
