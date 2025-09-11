'use client';

import dynamic from 'next/dynamic';
import { CheckCircle2, Copy, XCircle, Check, Wand2 } from 'lucide-react';

import type { SuggestCodeImprovementsOutput } from '@/ai/flows/ai-suggests-code-improvements';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';

const CodeEditor = dynamic(() => import('@/components/code-editor'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

interface SuggestionPanelProps {
  result: SuggestCodeImprovementsOutput | null;
  isLoading: boolean;
  originalCode: string;
}

const SuggestionPanel: React.FC<SuggestionPanelProps> = ({
  result,
  isLoading,
  originalCode,
}) => {
  const { toast } = useToast();
  const language = result?.language || 'javascript';

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Success', description: 'Code copied to clipboard.' });
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4 p-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-[300px] w-full" />
        </div>
      );
    }

    if (!result) {
      return (
        <div className="flex h-full min-h-[400px] items-center justify-center text-center">
          <div>
            <Wand2 className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">Ready for analysis</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Your AI-powered code analysis will appear here.
            </p>
          </div>
        </div>
      );
    }
    
    return (
      <ScrollArea className="h-full" style={{height: 'calc(100vh - 150px)'}}>
        <div className="p-4 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Language: {result.language}</h3>
            <div className="text-lg font-bold">Score: {result.score}/10</div>
          </div>

          <div>
            <h4 className="font-semibold flex items-center gap-2 mb-2">
              <XCircle className="text-red-500" />
              Bad Code:
            </h4>
            <div className="h-[150px] rounded-md border">
              <CodeEditor value={originalCode} readOnly language={language} />
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold flex items-center gap-2 mb-2">
              <Wand2 className="text-blue-400" />
              Issues:
            </h4>
            <div className="text-sm text-muted-foreground bg-secondary p-3 rounded-md whitespace-pre-wrap">
              {result.issues}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold flex items-center gap-2">
                <Check className="text-green-500" />
                Recommended Fix:
              </h4>
              <Button variant="ghost" size="sm" onClick={() => handleCopy(result.recommendedFix)}>
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </Button>
            </div>
            <div className="h-[300px] rounded-md border">
              <CodeEditor value={result.recommendedFix} readOnly language={language} />
            </div>
          </div>
        </div>
      </ScrollArea>
    );
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>AI Analysis</CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-grow">
        {renderContent()}
      </CardContent>
    </Card>
  );
};

export default SuggestionPanel;
