'use client';

import { useState, useTransition } from 'react';
import dynamic from 'next/dynamic';
import { Wand2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { reviewCodeAction } from '@/app/actions';
import type { SuggestCodeImprovementsOutput } from '@/ai/flows/ai-suggests-code-improvements';
import { useToast } from '@/hooks/use-toast';

const CodeEditor = dynamic(() => import('@/components/code-editor'), {
  ssr: false,
  loading: () => <Skeleton className="h-[500px] w-full" />,
});

const SuggestionPanel = dynamic(
  () => import('@/components/suggestion-panel'),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[calc(100vh-150px)] w-full" />,
  }
);

export default function AnalysisPage() {
  const [code, setCode] = useState<string>(`function factorial(n) {
  if (n < 0) {
    return "Number must be non-negative.";
  }
  if (n === 0 || n === 1) {
    return 1;
  }
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}`);
  const [result, setResult] = useState<SuggestCodeImprovementsOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleReview = () => {
    startTransition(async () => {
      const { data, error } = await reviewCodeAction(code);
      if (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error,
        });
        setResult(null);
      } else {
        setResult(data);
      }
    });
  };

  return (
    <div className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Your Code</CardTitle>
            <div className="flex items-center gap-4">
              <Button
                variant="default"
                className="bg-accent text-accent-foreground hover:bg-accent/90"
                onClick={handleReview}
                disabled={isPending}
              >
                {isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-current"></div>
                    Analyzing...
                  </div>
                ) : (
                  <>
                    <Wand2 />
                    Analyze Code
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[calc(100vh-250px)] min-h-[400px] rounded-md border">
              <CodeEditor
                language={result?.language || 'javascript'}
                value={code}
                onChange={(value) => setCode(value || '')}
              />
            </div>
          </CardContent>
        </Card>
      
        <div className="h-full">
          <SuggestionPanel
            result={result}
            isLoading={isPending}
            language={result?.language || 'javascript'}
          />
        </div>
    </div>
  );
}
