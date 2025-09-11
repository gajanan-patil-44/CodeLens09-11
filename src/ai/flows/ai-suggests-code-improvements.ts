'use server';
/**
 * @fileOverview AI-powered code improvement suggestions.
 *
 * - suggestCodeImprovements - A function that suggests code improvements.
 * - SuggestCodeImprovementsInput - The input type for the suggestCodeImprovements function.
 * - SuggestCodeImprovementsOutput - The return type for the suggestCodeImprovements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCodeImprovementsInputSchema = z.object({
  code: z.string().describe('The code to be analyzed and improved.'),
});
export type SuggestCodeImprovementsInput = z.infer<
  typeof SuggestCodeImprovementsInputSchema
>;

const Suggestion = z.object({
  title: z.string().describe('A short, descriptive title for the suggestion.'),
  recommendation: z.string().describe('The detailed recommendation or explanation.'),
  codeSnippet: z.string().optional().describe('An optional code snippet demonstrating the improvement. If no changes are needed for a category, you can omit this.'),
});

const SuggestCodeImprovementsOutputSchema = z.object({
  readability: Suggestion.describe('Suggestions for improving code readability, such as naming conventions, formatting, and clarity. If code is perfect, just say so.'),
  efficiency: Suggestion.describe('Suggestions for improving code performance and efficiency, like algorithmic optimizations. If code is perfect, just say so.'),
  bugs: Suggestion.describe('Identification of potential bugs, logic errors, or edge cases that might have been missed. If code is perfect, just say so.'),
  overall: z.string().describe('A summary of the findings. Start by saying if the code is good or needs improvement.'),
  language: z.string().describe('The detected programming language of the code.'),
  score: z.number().min(0).max(10).describe('An overall quality score for the code, out of 10.'),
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
  prompt: `You are an expert software architect and code reviewer. Your task is to first identify the programming language of the code provided. Then, analyze the given code and provide a comprehensive review covering three key areas: Readability, Efficiency, and Potential Bugs.

For each area, provide a title, a detailed recommendation, and an optional improved code snippet if applicable. If the code in a specific area is already excellent, state that and explain why.

Based on your analysis, provide an overall quality score for the code on a scale of 1 to 10, where 1 is poor and 10 is excellent.

Finally, provide an overall summary of your findings and the detected language.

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
