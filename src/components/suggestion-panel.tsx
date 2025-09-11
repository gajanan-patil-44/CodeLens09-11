'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  ThumbsUp,
} from 'lucide-react';

import type { SuggestCodeImprovementsOutput } from '@/ai/flows/ai-suggests-code-improvements';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from './ui/separator';
import { useToast } from '@/hooks/use-toast';

const CodeEditor = dynamic(() => import('@/components/code-editor'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

interface SuggestionPanelProps {
  result: SuggestCodeImprovementsOutput | null;
  isLoading: boolean;
  language: string;
}

const SuggestionPanel: React.FC<SuggestionPanelProps> = ({
  result,
  isLoading,
  language,
}) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!result?.improvedCode) return;
    navigator.clipboard.writeText(result.improvedCode);
    setCopied(true);
    toast({ title: 'Success', description: 'Improved code copied to clipboard.' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result?.improvedCode) return;
    const blob = new Blob([result.improvedCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `improved-code.${language.split('-')[0]}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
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
            <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">Ready for review</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Your AI-powered code suggestions will appear here.
            </p>
          </div>
        </div>
      );
    }

    if (!result.isBetter) {
      return (
        <Alert className="bg-primary/10 border-primary/20">
          <ThumbsUp className="h-4 w-4 text-primary" />
          <AlertTitle className="font-bold text-primary">
            Excellent Code!
          </AlertTitle>
          <AlertDescription>
            {result.explanation ||
              'Your code is already well-optimized. No improvements needed.'}
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold">Improved Code</h3>
          <p className="text-sm text-muted-foreground">
            Here is the optimized version of your code.
          </p>
          <div className="h-[300px] rounded-md border mt-2">
            <CodeEditor
              value={result.improvedCode}
              readOnly
              language={language}
            />
          </div>
        </div>
        <Separator />
        <div>
          <h3 className="font-semibold">Explanation</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap mt-2">
            {result.explanation}
          </p>
        </div>
      </div>
    );
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>AI Suggestions</CardTitle>
        <CardDescription>
          Review the AI-generated feedback and improvements.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[calc(100vh-320px)] min-h-[400px] overflow-y-auto">
        {renderContent()}
      </CardContent>
      {result?.isBetter && (
        <CardFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleCopy}
            disabled={copied}
          >
            {copied ? <CheckCircle2 /> : <Copy />}
            {copied ? 'Copied!' : 'Copy'}
          </Button>
          <Button variant="outline" onClick={handleDownload}>
            <Download />
            Download
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};

export default SuggestionPanel;
