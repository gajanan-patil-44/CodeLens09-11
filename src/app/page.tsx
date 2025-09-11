'use client';

import { useState, useTransition } from 'react';
import dynamic from 'next/dynamic';
import { Wand2, Languages } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Logo } from '@/components/logo';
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
    loading: () => <Skeleton className="h-[500px] w-full" />,
  }
);

export default function Home() {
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
  const [language, setLanguage] = useState<string>('javascript');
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
    <div className="flex min-h-screen w-full flex-col">
      <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Logo className="h-8 w-8 text-accent" />
          <h1 className="text-xl font-bold font-headline">CodeLens</h1>
        </div>
      </header>
      <main className="flex flex-1 flex-col items-stretch gap-8 p-4 md:gap-4 md:p-6 lg:flex-row">
        <div className="flex-1 lg:max-w-[50%]">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Your Code</CardTitle>
              <Select defaultValue={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[180px]">
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4" />
                    <SelectValue placeholder="Select Language" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="typescript">TypeScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="css">CSS</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent>
              <div className="h-[calc(100vh-250px)] min-h-[400px] rounded-md border">
                <CodeEditor
                  language={language}
                  value={code}
                  onChange={(value) => setCode(value || '')}
                />
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="flex items-center justify-center">
          <Button
            size="lg"
            variant="default"
            className="bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={handleReview}
            disabled={isPending}
          >
            {isPending ? (
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-current"></div>
                Reviewing...
              </div>
            ) : (
              <>
                <Wand2 />
                Review Code
              </>
            )}
          </Button>
        </div>
        <div className="flex-1 lg:max-w-[50%]">
          <SuggestionPanel
            result={result}
            isLoading={isPending}
            language={language}
          />
        </div>
      </main>
    </div>
  );
}
