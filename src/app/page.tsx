
'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Wand2, ClipboardPaste } from 'lucide-react';

import type { SuggestCodeImprovementsOutput } from '@/ai/flows/ai-suggests-code-improvements';
import { reviewCodeAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import SuggestionPanel from '@/components/suggestion-panel';
import { useTheme } from 'next-themes';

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
  const [isLoading, setIsLoading] = useState(false);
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
    } else {
      setResult(data);
    }
    setIsLoading(false);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setCode(text);
        toast({
          title: 'Success',
          description: 'Code pasted from clipboard.',
        });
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
    <main className="flex-1 flex flex-col h-[calc(100vh-3rem)]">
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
        <div className="flex flex-col h-full bg-card">
          <header className="h-12 flex items-center justify-between px-4 border-b">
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
                <Wand2 className="mr-2" />
                {isLoading ? 'Analyzing...' : 'Analyze Code'}
              </Button>
            </div>
          </header>
          <div className="flex-1 relative min-h-0">
            <CodeEditor
              value={code}
              onChange={(value) => setCode(value || '')}
              theme={resolvedTheme}
            />
          </div>
        </div>
        <div className="flex flex-col h-full min-h-0">
          <SuggestionPanel result={result} isLoading={isLoading} originalCode={code} />
        </div>
      </div>
    </main>
  );
}

    