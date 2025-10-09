
'use client';

import dynamic from 'next/dynamic';
import { Copy, Wand2, BookOpen, Zap, Bug, Sparkles, HelpCircle, Beaker, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useState } from 'react';
import { useTheme } from 'next-themes';

import type { SuggestCodeImprovementsOutput } from '@/ai/flows/ai-suggests-code-improvements';
import { explainCodeAction, generateTestsAction } from '@/app/actions';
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAppContext } from '@/context/app-context';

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
  const { resolvedTheme } = useTheme();
  const [isExplainDialogOpen, setIsExplainDialogOpen] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [isExplanationLoading, setIsExplanationLoading] = useState(false);
  const [isTestCasesDialogOpen, setIsTestCasesDialogOpen] = useState(false);
  const [testCases, setTestCases] = useState('');
  const [isTestCasesLoading, setIsTestCasesLoading] = useState(false);
  const { setIsLoading: setAppIsLoading } = useAppContext();
  
  const language = result?.language || 'javascript';

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Success', description: 'Code copied to clipboard.' });
  };
  
  const handleExplain = async () => {
    setIsExplainDialogOpen(true);
    setIsExplanationLoading(true);
    setExplanation('');
    setAppIsLoading(true);

    const { data, error } = await explainCodeAction(
      originalCode,
      result?.improvedCode
    );

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error,
      });
      setIsExplainDialogOpen(false);
    } else if (data) {
      setExplanation(data.explanation);
    }
    setIsExplanationLoading(false);
    setAppIsLoading(false);
  };

  const handleGenerateTests = async () => {
    if (!result?.improvedCode && !originalCode) return;
    setIsTestCasesDialogOpen(true);
    setIsTestCasesLoading(true);
    setTestCases('');
    setAppIsLoading(true);

    const codeToTest = result?.improvedCode || originalCode;

    const { data, error } = await generateTestsAction(
      codeToTest,
      result!.language
    );

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error,
      });
      setIsTestCasesDialogOpen(false);
    } else if (data) {
      setTestCases(data.testCases);
    }
    setIsTestCasesLoading(false);
    setAppIsLoading(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'bg-green-500';
    if (score >= 5) return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex h-full min-h-[400px] items-center justify-center text-center p-4">
          <div className="flex flex-col items-center">
            <Loader2 className="h-12 w-12 text-muted-foreground animate-spin" />
            <h3 className="mt-4 text-lg font-medium">AI is analyzing your code...</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Please wait a moment.
            </p>
          </div>
        </div>
      );
    }

    if (!result) {
      return (
        <div className="flex h-full min-h-[400px] items-center justify-center text-center p-4">
          <div className="flex flex-col items-center">
            <Wand2 className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">Ready for analysis</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Your AI-powered code analysis will appear here.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex justify-between items-center gap-4">
          <h3 className="text-lg font-semibold">Language: {result.language}</h3>
          <Badge className={`text-lg font-bold text-white ${getScoreColor(result.score)}`}>
            Score: {result.score}/10
          </Badge>
        </div>

        {result.improvedCode && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h4 className="font-semibold text-lg">Improved Code</h4>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button variant="outline" size="sm" onClick={handleExplain} disabled={isExplanationLoading || isTestCasesLoading}>
                  {isExplanationLoading ? <Loader2 className="animate-spin" /> : <HelpCircle />}
                  Explain
                </Button>
                 <Button variant="outline" size="sm" onClick={handleGenerateTests} disabled={isTestCasesLoading || isExplanationLoading}>
                  {isTestCasesLoading ? <Loader2 className="animate-spin" /> : <Beaker />}
                  Test Cases
                </Button>
              </div>
            </div>
            <div className="h-[250px] md:h-[300px] rounded-md border relative">
              <CodeEditor value={result.improvedCode} readOnly language={language} theme={resolvedTheme} formatOnLoad />
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 z-10"
                onClick={() => handleCopy(result.improvedCode!)}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </Button>
            </div>
          </div>
        )}
        
        { !result.improvedCode && (
            <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h4 className="font-semibold text-lg">Well Done!</h4>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button variant="outline" size="sm" onClick={handleExplain} disabled={isExplanationLoading || isTestCasesLoading}>
                  {isExplanationLoading ? <Loader2 className="animate-spin" /> : <HelpCircle />}
                  Why is it good?
                </Button>
                <Button variant="outline" size="sm" onClick={handleGenerateTests} disabled={isTestCasesLoading || isExplanationLoading}>
                   {isTestCasesLoading ? <Loader2 className="animate-spin" /> : <Beaker />}
                  Test Cases
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Your code is already well-optimized. See the detailed analysis below for why it's a great solution.</p>
          </div>
        )}

        <Separator />
        
        <h4 className="font-semibold text-lg">Detailed Analysis</h4>
        <Accordion type="multiple" defaultValue={['readability', 'efficiency', 'bugs']} className="w-full">
          {result.readability && (
            <AccordionItem value="readability">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-400" />
                  <h4 className="font-semibold">Readability</h4>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                  <ReactMarkdown className="markdown-content text-sm text-muted-foreground">
                    {result.readability.explanation}
                  </ReactMarkdown>
                  <div className="h-[250px] md:h-[300px] rounded-md border relative">
                    <CodeEditor value={result.readability.codeSnippet} readOnly language={language} theme={resolvedTheme} formatOnLoad />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
          {result.efficiency && (
              <AccordionItem value="efficiency">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-400" />
                  <h4 className="font-semibold">Efficiency</h4>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                  <ReactMarkdown className="markdown-content text-sm text-muted-foreground">
                    {result.efficiency.explanation}
                  </ReactMarkdown>
                  <div className="h-[250px] md:h-[300px] rounded-md border relative">
                    <CodeEditor value={result.efficiency.codeSnippet} readOnly language={language} theme={resolvedTheme} formatOnLoad />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
          {result.bugs && (
              <AccordionItem value="bugs">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  <Bug className="h-5 w-5 text-red-500" />
                  <h4 className="font-semibold">Potential Bugs</h4>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                   <ReactMarkdown className="markdown-content text-sm text-muted-foreground">
                    {result.bugs.explanation}
                  </ReactMarkdown>
                  <div className="h-[250px] md:h-[300px] rounded-md border relative">
                    <CodeEditor value={result.bugs.codeSnippet} readOnly language={language} theme={resolvedTheme} formatOnLoad />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </div>
    );
  };

  return (
    <>
      <Card className="h-full flex flex-col bg-card border-0 shadow-none rounded-none">
        <CardHeader>
          <CardTitle>AI Analysis</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 min-h-0">
          <ScrollArea className="h-full">
            {renderContent()}
          </ScrollArea>
        </CardContent>
      </Card>
      <Dialog open={isExplainDialogOpen} onOpenChange={setIsExplainDialogOpen}>
        <DialogContent className="max-w-2xl w-[90vw] rounded-lg">
          <DialogHeader>
            <DialogTitle>Why these improvements?</DialogTitle>
          </DialogHeader>
          {isExplanationLoading ? (
            <div className="space-y-4 py-8">
              <div className="flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            </div>
          ) : (
            <ScrollArea className="max-h-[70vh] pr-4">
              <ReactMarkdown className="markdown-content text-sm text-muted-foreground">
                {explanation}
              </ReactMarkdown>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={isTestCasesDialogOpen} onOpenChange={setIsTestCasesDialogOpen}>
        <DialogContent className="max-w-3xl w-[90vw] rounded-lg">
          <DialogHeader>
            <DialogTitle>Generated Test Cases</DialogTitle>
          </DialogHeader>
          {isTestCasesLoading ? (
            <div className="space-y-4 py-8">
               <div className="flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            </div>
          ) : (
            <div className="h-[70vh] rounded-md border relative">
              <CodeEditor value={testCases} readOnly language={language} theme={resolvedTheme} formatOnLoad />
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 z-10"
                onClick={() => handleCopy(testCases)}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SuggestionPanel;
