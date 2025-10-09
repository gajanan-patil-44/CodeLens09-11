
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { History, Code, Star, ArrowRight, Trash2, X } from 'lucide-react';
import { HistoryItem } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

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
  
  const handleClearHistory = () => {
    try {
      localStorage.removeItem('analysisHistory');
      setHistory([]);
    } catch (e) {
      console.error("Failed to clear history:", e);
    }
  };

  const handleDeleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      const newHistory = history.filter(item => item.id !== id);
      localStorage.setItem('analysisHistory', JSON.stringify(newHistory));
      setHistory(newHistory);
    } catch (e) {
      console.error("Failed to delete history item:", e);
    }
  };


  if (!isClient) {
    return (
      <div className="container mx-auto p-4 md:p-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <History className="h-8 w-8" />
            <h1 className="text-3xl font-bold">Analysis History</h1>
          </div>
        </div>
        <div className="space-y-4">
          <Card><CardHeader><CardTitle><div className="h-6 w-3/4 bg-muted rounded-md animate-pulse" /></CardTitle><CardDescription><div className="h-4 w-1/2 bg-muted rounded-md animate-pulse mt-2" /></CardDescription></CardHeader></Card>
          <Card><CardHeader><CardTitle><div className="h-6 w-2/3 bg-muted rounded-md animate-pulse" /></CardTitle><CardDescription><div className="h-4 w-1/2 bg-muted rounded-md animate-pulse mt-2" /></CardDescription></CardHeader></Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <History className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Analysis History</h1>
        </div>
        {history.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="mr-2" />
                Clear All History
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all your analysis history.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearHistory}>
                  Yes, delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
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
            <Link href={`/history/${item.id}`} key={item.id} className="block group relative">
              <Card className="hover:border-primary/50 transition-colors">
                <CardHeader>
                  <CardTitle className="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
                    <span className="truncate pr-12 font-mono text-lg order-2 sm:order-1">{item.code.split('\\n')[0]}</span>
                    <div className="flex items-center gap-2 text-lg flex-shrink-0 order-1 sm:order-2 self-end sm:self-start">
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
                     <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                       View Details
                       <ArrowRight className="ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => handleDeleteHistoryItem(e, item.id)}
                aria-label="Delete item"
              >
                <X />
              </Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
