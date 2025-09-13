
import type { SuggestCodeImprovementsOutput } from '@/ai/flows/ai-suggests-code-improvements';

export interface HistoryItem {
  id: string;
  code: string;
  result: SuggestCodeImprovementsOutput;
  timestamp: string;
}
