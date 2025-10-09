
'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Wand2, ClipboardPaste, Loader2 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { v4 as uuidv4 } from 'uuid';

import type { SuggestCodeImprovementsOutput } from '@/ai/flows/ai-suggests-code-improvements';
import type { HistoryItem } from '@/lib/types';
import { reviewCodeAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import SuggestionPanel from '@/components/suggestion-panel';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppContext } from '@/context/app-context';

const CodeEditor = dynamic(() => import('@/components/code-editor'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

const initialCode = `function factorial(n) {
  if (n === 0) {
    return 1;
  }
  return n * factorial(n - 1);
}`;

export default function AnalysisPage() {
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<SuggestCodeImprovementsOutput | null>(
    null
  );
  const { isLoading, setIsLoading } = useAppContext();
  const { toast } = useToast();
  const { resolvedTheme } = useTheme();

  const handleReview = async () => {
    setIsLoading(true);
    setResult(null);
    const { data, error } = await reviewCodeAction(code);
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error,
      });
    } else if (data) {
      setResult(data);
      saveToHistory(data);
    }
    setIsLoading(false);
  };
  
  const saveToHistory = (analysisResult: SuggestCodeImprovementsOutput) => {
    try {
      const historyItem: HistoryItem = {
        id: uuidv4(),
        code: code,
        result: analysisResult,
        timestamp: new Date().toISOString(),
      };
      const existingHistory: HistoryItem[] = JSON.parse(localStorage.getItem('analysisHistory') || '[]');
      const newHistory = [historyItem, ...existingHistory];
      localStorage.setItem('analysisHistory', JSON.stringify(newHistory));
    } catch (e) {
      console.error("Failed to save to history:", e);
    }
  };


  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setCode(text);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Clipboard is empty or does not contain text.',
        });
      }
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description:
          'Failed to read from clipboard. Please check browser permissions.',
      });
    }
  };

  return (
    <main className="flex-1 flex flex-col overflow-hidden h-[calc(100vh-3rem)]">
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-px bg-border overflow-hidden">
        {/* Left Panel: Code Editor */}
        <div className="bg-card overflow-hidden">
          <ScrollArea className="h-full">
            <div className="flex flex-col h-full">
              <header className="h-12 flex-shrink-0 flex items-center justify-between px-4 border-b sticky top-0 bg-card z-10">
                <h2 className="text-lg font-semibold">Your Code</h2>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handlePaste}
                    disabled={isLoading}
                    size="sm"
                    variant="outline"
                  >
                    <ClipboardPaste className="mr-2" />
                    Paste
                  </Button>
                  <Button onClick={handleReview} disabled={isLoading} size="sm">
                    {isLoading ? (
                      <Loader2 className="mr-2 animate-spin" />
                    ) : (
                      <Wand2 className="mr-2" />
                    )}
                    {isLoading ? 'Analyzing...' : 'Analyze Code'}
                  </Button>
                </div>
              </header>
              <div className="flex-1 relative min-h-[calc(100vh-8rem)]">
                <CodeEditor
                  value={code}
                  onChange={(value) => setCode(value || '')}
                  theme={resolvedTheme}
                />
              </div>
            </div>
          </ScrollArea>
        </div>

        {/* Right Panel: AI Analysis */}
        <div className="bg-card overflow-hidden">
          <ScrollArea className="h-full">
            <SuggestionPanel result={result} isLoading={isLoading} originalCode={code} />
          </ScrollArea>
        </div>
      </div>
    </main>
  );
}
