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

const SuggestCodeImprovementsOutputSchema = z.object({
  language: z.string().describe('The detected programming language of the code.'),
  issues: z.string().describe('A bulleted list of issues found in the code, formatted as a single string with each issue on a new line starting with a hyphen.'),
  recommendedFix: z.string().describe('The complete, improved code snippet that fixes all identified issues.'),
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
  prompt: `You are an expert software architect and code reviewer. Your task is to first identify the programming language of the code provided.
Then, analyze the given code and provide a comprehensive review.

1.  **Identify Issues:** List the problems in the code. This should cover readability, efficiency, and potential bugs. Format this as a single string with each issue on a new line starting with a hyphen.
2.  **Provide Recommended Fix:** Create a single, complete code snippet that resolves all the identified issues and represents the best version of the code. Include comments where appropriate to explain the changes.
3.  **Score:** Provide an overall quality score for the original code on a scale of 1 to 10, where 1 is poor and 10 is excellent.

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
