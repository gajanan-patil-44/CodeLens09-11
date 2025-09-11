'use client';

import dynamic from 'next/dynamic';
import { CheckCircle2, Copy, Download, ThumbsUp, Lightbulb, Bug, BrainCircuit } from 'lucide-react';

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
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';

const CodeEditor = dynamic(() => import('@/components/code-editor'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

interface SuggestionPanelProps {
  result: SuggestCodeImprovementsOutput | null;
  isLoading: boolean;
}

const SuggestionCategory = ({
  title,
  icon,
  recommendation,
  codeSnippet,
  language,
}: {
  title:string;
  icon: React.ReactNode;
  recommendation: string;
  codeSnippet?: string | null;
  language: string;
}) => (
  <div className="space-y-4">
    <div>
      <h3 className="font-semibold flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <p className="text-sm text-muted-foreground whitespace-pre-wrap mt-2">
        {recommendation}
      </p>
    </div>
    {codeSnippet && (
      <div>
        <h4 className="text-sm font-semibold mb-2">Suggested Code:</h4>
        <div className="h-[200px] rounded-md border">
          <CodeEditor value={codeSnippet} readOnly language={language} />
        </div>
      </div>
    )}
  </div>
);

const SuggestionPanel: React.FC<SuggestionPanelProps> = ({
  result,
  isLoading,
}) => {
  const { toast } = useToast();
  const language = result?.language || 'javascript';

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Success', description: 'Code copied to clipboard.' });
  };

  const handleDownload = () => {
    if (!result) return;
    const allCode = [
      result.readability.codeSnippet,
      result.efficiency.codeSnippet,
      result.bugs.codeSnippet,
    ]
      .filter(Boolean)
      .join('\n\n---\n\n');

    if (!allCode) {
      toast({
        variant: 'destructive',
        title: 'Nothing to download',
        description: 'There are no code snippets to download.',
      });
      return;
    }

    const blob = new Blob([allCode], { type: 'text/plain' });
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
            <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">Ready for analysis</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Your AI-powered code analysis will appear here.
            </p>
          </div>
        </div>
      );
    }
    
    const hasSuggestions = result.readability.codeSnippet || result.efficiency.codeSnippet || result.bugs.codeSnippet;

    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b">
            <Alert>
              <BrainCircuit className="h-4 w-4" />
              <div className='flex items-center justify-between'>
                <AlertTitle className='font-bold'>Overall Assessment</AlertTitle>
                <Badge variant={result.score > 8 ? "default" : result.score > 5 ? "secondary" : "destructive"}>
                  Score: {result.score}/10
                </Badge>
              </div>
              <AlertDescription className="mt-2">{result.overall}</AlertDescription>
            </Alert>
        </div>
      
        <Tabs defaultValue="readability" className="flex-grow flex flex-col">
          <div className="px-4 pt-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="readability">Readability</TabsTrigger>
              <TabsTrigger value="efficiency">Efficiency</TabsTrigger>
              <TabsTrigger value="bugs">Bugs</TabsTrigger>
            </TabsList>
          </div>
          <ScrollArea className="flex-grow" style={{height: 'calc(100vh - 450px)'}}>
            <TabsContent value="readability" className="p-4 m-0">
              <SuggestionCategory
                title="Readability Analysis"
                icon={<Lightbulb className="text-blue-400" />}
                recommendation={result.readability.recommendation}
                codeSnippet={result.readability.codeSnippet}
                language={language}
              />
            </TabsContent>
            <TabsContent value="efficiency" className="p-4 m-0">
              <SuggestionCategory
                title="Efficiency Analysis"
                icon={<ThumbsUp className="text-green-400" />}
                recommendation={result.efficiency.recommendation}
                codeSnippet={result.efficiency.codeSnippet}
                language={language}
              />
            </TabsContent>
            <TabsContent value="bugs" className="p-4 m-0">
              <SuggestionCategory
                title="Potential Bug Analysis"
                icon={<Bug className="text-red-400" />}
                recommendation={result.bugs.recommendation}
                codeSnippet={result.bugs.codeSnippet}
                language={language}
              />
            </TabsContent>
          </ScrollArea>
        </Tabs>

        {hasSuggestions && (
          <CardFooter className="gap-2 border-t pt-4">
            <Button
              variant="outline"
              onClick={() => handleCopy([result.readability.codeSnippet, result.efficiency.codeSnippet, result.bugs.codeSnippet].filter(Boolean).join('\n\n'))}
            >
              <Copy />
              Copy All Code
            </Button>
            <Button variant="outline" onClick={handleDownload}>
              <Download />
              Download All
            </Button>
          </CardFooter>
        )}
      </div>
    );
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>AI Analysis</CardTitle>
        <CardDescription>
          Comprehensive feedback on readability, efficiency, and potential bugs.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 flex-grow">
        {renderContent()}
      </CardContent>
    </Card>
  );
};

export default SuggestionPanel;
