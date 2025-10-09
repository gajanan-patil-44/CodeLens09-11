
'use server';
/**
 * @fileOverview Generates test cases for a given code snippet.
 *
 * - generateTestCases - A function that handles the test case generation process.
 * - GenerateTestCasesInput - The input type for the generateTestCases function.
 * - GenerateTestCasesOutput - The return type for the generateTestCases function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTestCasesInputSchema = z.object({
  code: z.string().describe('The code to generate test cases for.'),
  language: z.string().describe('The programming language of the code.'),
});
export type GenerateTestCasesInput = z.infer<typeof GenerateTestCasesInputSchema>;

const GenerateTestCasesOutputSchema = z.object({
  testCases: z.string().describe('The generated test cases, formatted as code.'),
});
export type GenerateTestCasesOutput = z.infer<typeof GenerateTestCasesOutputSchema>;

export async function generateTestCases(input: GenerateTestCasesInput): Promise<GenerateTestCasesOutput> {
  return generateTestCasesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTestCasesPrompt',
  input: {schema: GenerateTestCasesInputSchema},
  output: {schema: GenerateTestCasesOutputSchema},
  prompt: `You are an expert QA engineer with 20 years of experience in software testing. Your task is to write a comprehensive suite of unit tests for the given code snippet.

The language of the code is: {{{language}}}.

Use a popular testing framework suitable for this language (e.g., Jest for JavaScript/TypeScript, pytest for Python, JUnit for Java, etc.).

Your response must include tests that cover:
1.  **Happy Path:** Basic functionality with typical inputs.
2.  **Edge Cases:** Boundary values, zero, null, empty inputs, etc.
3.  **Error Handling:** How the code behaves with invalid or unexpected inputs.

**Important:** Provide only the code for the test cases. Do not include any explanations or conversational text. The code must be properly formatted with correct newlines and indentation to be readable. Your final output must be only the formatted code and nothing else.

Code to test:
\`\`\`
{{{code}}}
\`\`\`
`,
});

const generateTestCasesFlow = ai.defineFlow(
  {
    name: 'generateTestCasesFlow',
    inputSchema: GenerateTestCasesInputSchema,
    outputSchema: GenerateTestCasesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
