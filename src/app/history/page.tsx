
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { History, Code, Star, ArrowRight } from 'lucide-react';
import { HistoryItem } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const storedHistory = JSON.parse(localStorage.getItem('analysisHistory') || '[]');
      setHistory(storedHistory);
    } catch (e) {
      console.error("Failed to load history:", e);
    }
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-500';
    if (score >= 5) return 'text-yellow-500';
    return 'text-red-500';
  };

  if (!isClient) {
    return null; // Render nothing on the server
  }

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="flex items-center gap-3 mb-6">
        <History className="h-8 w-8" />
        <h1 className="text-3xl font-bold">Analysis History</h1>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-lg text-muted-foreground">You have no saved analyses yet.</p>
          <p className="text-sm text-muted-foreground mt-2">Run an analysis to see it appear here.</p>
          <Button asChild className="mt-6">
            <Link href="/">
              <Code className="mr-2" />
              Analyze Code
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <Link href={`/history/${item.id}`} key={item.id} className="block">
              <Card className="hover:border-primary/50 transition-colors">
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span className="truncate pr-4 font-mono text-lg">{item.code.split('\\n')[0]}</span>
                    <div className="flex items-center gap-2 text-lg">
                      <Star className={`h-5 w-5 ${getScoreColor(item.result.score)}`} />
                      <span className={`font-bold ${getScoreColor(item.result.score)}`}>{item.result.score}/10</span>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    Analyzed {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })} &middot; {item.result.language}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-end">
                    <Button variant="ghost" size="sm">
                       View Details
                       <ArrowRight className="ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
