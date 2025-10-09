
'use server';
/**
 * @fileOverview Explains code improvements suggested by the AI or confirms that the current code is already well-optimized.
 *
 * - aiProvidesCodeExplanations - A function that handles the code explanation process.
 * - AiProvidesCodeExplanationsInput - The input type for the aiProvidesCodeExplanations function.
 * - AiProvidesCodeExplanationsOutput - The return type for the aiProvidesCodeExplanations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiProvidesCodeExplanationsInputSchema = z.object({
  code: z.string().describe('The code to be analyzed.'),
  suggestions: z.string().optional().describe('The AI-suggested code improvements.'),
});
export type AiProvidesCodeExplanationsInput = z.infer<typeof AiProvidesCodeExplanationsInputSchema>;

const AiProvidesCodeExplanationsOutputSchema = z.object({
  explanation: z.string().describe('The explanation of the suggested code improvements or confirmation that the code is well-optimized.'),
});
export type AiProvidesCodeExplanationsOutput = z.infer<typeof AiProvidesCodeExplanationsOutputSchema>;

export async function aiProvidesCodeExplanations(input: AiProvidesCodeExplanationsInput): Promise<AiProvidesCodeExplanationsOutput> {
  return aiProvidesCodeExplanationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiProvidesCodeExplanationsPrompt',
  input: {schema: AiProvidesCodeExplanationsInputSchema},
  output: {schema: AiProvidesCodeExplanationsOutputSchema},
  prompt: `You are a friendly and helpful programming tutor. Your goal is to explain code to a beginner in a way that is easy to understand.

  {{#if suggestions}}
  The user has provided this original code:
  \`\`\`
  {{{code}}}
  \`\`\`

  You suggested this improved version, which must be properly formatted:
  \`\`\`
  {{{suggestions}}}
  \`\`\`

  Explain the reasoning behind your suggestions in simple English. Use a bullet-point list. Focus on what makes the new code better in terms of clarity, safety, and performance, as if you were explaining it to someone who is just starting to learn to code. Avoid complex jargon.
  {{else}}
  The user has provided the following code:
  \`\`\`
  {{{code}}}
  \`\`\`

  Confirm that the code is already well-optimized. Explain in simple, encouraging terms why it's a good solution, mentioning aspects like readability and efficiency.
  {{/if}}
  `,
});

const aiProvidesCodeExplanationsFlow = ai.defineFlow(
  {
    name: 'aiProvidesCodeExplanationsFlow',
    inputSchema: AiProvidesCodeExplanationsInputSchema,
    outputSchema: AiProvidesCodeExplanationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
