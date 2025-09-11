'use server';
/**
 * @fileOverview A dev server for running Genkit flows.
 */
import { config } from 'dotenv';
config();

import '@/ai/flows/ai-suggests-code-improvements.ts';
import '@/ai/flows/ai-provides-code-explanations.ts';
import '@/ai/flows/ai-generates-test-cases.ts';
