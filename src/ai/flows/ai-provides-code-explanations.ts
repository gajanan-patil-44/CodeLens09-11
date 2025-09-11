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
  prompt: `You are a senior software engineer reviewing code and providing explanations.

  {% if suggestions %}
  The user has provided the following code:
  \`\`\`
  {{{code}}}
  \`\`\`

  You have suggested the following improvements:
  \`\`\`
  {{{suggestions}}}
  \`\`\`

  Explain the reasoning behind your suggestions. What makes your suggested code better than the original code in terms of readability and efficiency?
  {% else %}
  The user has provided the following code:
  \`\`\`
  {{{code}}}
  \`\`\`

  Confirm that the code is already well-optimized. If so explain why it is already the best possible solution. 
  {% endif %}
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
