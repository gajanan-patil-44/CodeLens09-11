
'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

import type { HistoryItem } from '@/lib/types';
import SuggestionPanel from '@/components/suggestion-panel';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';


const CodeEditor = dynamic(() => import('@/components/code-editor'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

export default function HistoryDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [item, setItem] = useState<HistoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { resolvedTheme } = useTheme();
  const router = useRouter();
  
  useEffect(() => {
    try {
      const storedHistory: HistoryItem[] = JSON.parse(localStorage.getItem('analysisHistory') || '[]');
      const foundItem = storedHistory.find(h => h.id === id);
      if (foundItem) {
        setItem(foundItem);
      }
    } catch (e) {
      console.error("Failed to load history item:", e);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-px bg-border overflow-hidden">
        <Skeleton className="h-full w-full" />
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-3rem)] text-center p-4">
        <h2 className="text-2xl font-bold">Analysis Not Found</h2>
        <p className="text-muted-foreground mt-2">The requested analysis could not be found in your history.</p>
        <Button onClick={() => router.push('/history')} className="mt-6">
          <ArrowLeft className="mr-2" />
          Back to History
        </Button>
      </div>
    );
  }

  return (
    <main className="flex-1 flex flex-col h-[calc(100vh-3rem)] overflow-hidden">
        <div className="p-4 border-b">
            <Button onClick={() => router.push('/history')} variant="outline" size="sm">
            <ArrowLeft className="mr-2" />
            Back to History
            </Button>
        </div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-px bg-border overflow-hidden">
        <div className="bg-card overflow-hidden">
          <ScrollArea className="h-full">
            <div className="flex flex-col h-full">
              <header className="h-12 flex-shrink-0 flex items-center justify-between px-4 border-b sticky top-0 bg-card z-10">
                <h2 className="text-lg font-semibold">Original Code</h2>
              </header>
              <div className="flex-1 relative min-h-[calc(100vh-10rem)]">
                <CodeEditor
                  value={item.code}
                  readOnly
                  theme={resolvedTheme}
                  language={item.result.language}
                />
              </div>
            </div>
          </ScrollArea>
        </div>
        <div className="bg-card overflow-hidden">
          <ScrollArea className="h-full">
            <SuggestionPanel result={item.result} isLoading={false} originalCode={item.code} />
          </ScrollArea>
        </div>
      </div>
    </main>
  );
}
