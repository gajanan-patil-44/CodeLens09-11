'use client';

import { useState, useTransition, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Wand2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { reviewCodeAction } from '@/app/actions';
import type { SuggestCodeImprovementsOutput } from '@/ai/flows/ai-suggests-code-improvements';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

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
  const [code, setCode] = useState<string>('function add(a, b) {\n  return a + b;\n}');
  const [result, setResult] = useState<SuggestCodeImprovementsOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);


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

  if (loading || !user) {
    return (
       <div className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="flex flex-col gap-6 h-full">
          <Card>
            <CardHeader>
              <CardTitle><Skeleton className="h-8 w-32" /></CardTitle>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[calc(100vh-400px)] min-h-[300px] rounded-md border" />
            </CardContent>
          </Card>
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="h-full">
          <Skeleton className="h-full w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="flex flex-col gap-6 h-full">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Your Code</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[calc(100vh-400px)] min-h-[300px] rounded-md border">
                <CodeEditor
                  language={result?.language || 'javascript'}
                  value={code}
                  onChange={(value) => setCode(value || '')}
                />
              </div>
            </CardContent>
          </Card>
           <Button
              variant="default"
              className="bg-accent text-accent-foreground hover:bg-accent/90 w-full"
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
                  Review
                </>
              )}
            </Button>
        </div>
      
        <div className="h-full">
          <SuggestionPanel
            result={result}
            isLoading={isPending}
            originalCode={code}
          />
        </div>
    </div>
  );
}
