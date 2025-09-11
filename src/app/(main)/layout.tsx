
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CodeLens',
  description: 'AI-powered code review and improvement suggestions.',
};

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
