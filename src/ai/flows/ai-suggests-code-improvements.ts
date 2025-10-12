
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
      'A detailed explanation of the issue in the original code and the suggested fix, formatted as Markdown. Use bolding for emphasis and code fences for inline snippets. If the code is already good, explain why it adheres to best practices.'
    ),
  codeSnippet: z.string().describe('The relevant code snippet from the original code for this category, which must be properly formatted with correct newlines and indentation. If no issues are found, this will be the original snippet.'),
});

const SuggestCodeImprovementsOutputSchema = z.object({
  language: z.string().describe('The detected programming language of the code.'),
  improvedCode: z
    .string()
    .optional()
    .describe(
      'The complete, improved version of the code. This should only be provided if meaningful improvements were made. The code must be properly formatted with newlines and indentation.'
    ),
  readability: SuggestionSchema.describe(
    'Suggestions for improving the readability of the original code.'
  ),
  efficiency: SuggestionSchema.describe(
    'Suggestions for improving the efficiency of the original code.'
  ),
  bugs: SuggestionSchema.describe(
    'Identification of potential bugs in the original code and how to fix them.'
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
  prompt: `You are a principal software engineer at Google with 20 years of experience, specializing in high-performance code and software architecture. Your task is to conduct an expert code review of the provided code. First, identify the programming language.

**Your analysis must focus exclusively on the original code provided.**

If the original code is already well-written, production-ready, and has a high score (9 or 10), do NOT suggest an \`improvedCode\`. Instead, your explanations for each category should confirm that the code adheres to best practices and explain why.

Your review must include:
1.  **An optional \`improvedCode\` snippet**: This must be a complete, optimized version of the code, properly formatted with newlines and indentation, only if there are significant improvements to be made. If the original code is already excellent, do not provide this field.
2.  **Detailed Analysis of the Original Code**: A breakdown for three categories: Readability, Efficiency, and Potential Bugs.
    For each category, provide:
    a.  **Explanation:** A detailed, point-wise list in Markdown explaining issues found in the **original code**. If no issues are found, explain why the original code is good in that regard. Use simple English suitable for a beginner, with bolding and backticks for emphasis.
    b.  **Code Snippet:** The specific, isolated code snippet **from the original code** that demonstrates the point. This snippet must be properly formatted with correct newlines and indentation. If no issues are found, provide the relevant snippet from the original code and explain why it is a good example.
3.  **An overall quality score for the original code** on a scale of 1 to 10.

**Important:** Every code snippet you return, including the \`improvedCode\` and all \`codeSnippet\` fields, must be properly formatted with correct newlines and indentation to be readable. Your final output must be only the formatted JSON and nothing else.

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
