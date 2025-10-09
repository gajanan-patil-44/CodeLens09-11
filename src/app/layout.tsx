
'use client';

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { Code, History } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AppProvider, useAppContext } from '@/context/app-context';
import { cn } from '@/lib/utils';

function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { isLoading } = useAppContext();

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Source+Code+Pro:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <SidebarProvider defaultOpen={false}>
          <Sidebar>
            <SidebarHeader>
              <div className={cn("flex items-center gap-2", isLoading && "animate-pulse")}>
                <Logo className="h-5 w-5 text-blue-500" />
                <span className="bg-gradient-to-r from-blue-500 to-orange-500 bg-clip-text text-lg font-extrabold text-transparent">
                  CodeLens
                </span>
              </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <Link href="/" passHref>
                    <SidebarMenuButton as="a" isActive={pathname === '/'} tooltip="Analysis">
                      <Code />
                      <span>Analysis</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Link href="/history" passHref>
                    <SidebarMenuButton as="a" isActive={pathname.startsWith('/history')} tooltip="History">
                      <History />
                      <span>History</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
              {/* Can add elements to the footer later */}
            </SidebarFooter>
          </Sidebar>
          <SidebarInset>
            <header className="flex h-12 items-center justify-between border-b px-4 md:px-6">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <div className={cn("flex items-center gap-2 md:hidden", isLoading && "animate-pulse")}>
                  <Logo className="h-5 w-5 text-blue-500" />
                  <span className="bg-gradient-to-r from-blue-500 to-orange-500 bg-clip-text text-base font-extrabold text-transparent">
                    CodeLens
                  </span>
                </div>
              </div>
              <div></div>
            </header>
            {children}
          </SidebarInset>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AppProvider>
      <AppLayout>{children}</AppLayout>
    </AppProvider>
  )
}
