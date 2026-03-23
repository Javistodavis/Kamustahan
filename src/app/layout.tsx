import type {Metadata} from 'next';
import './globals.css';
import { Navigation } from '@/components/Navigation';
import { AuthProvider } from '@/hooks/use-auth';

export const metadata: Metadata = {
  title: 'Kamustahan - Student Well-being App',
  description: 'A safe space for student mood check-ins and counselor support.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased selection:bg-primary/30 bg-background overflow-x-hidden">
        <AuthProvider>
          <div className="flex flex-col md:flex-row min-h-screen w-full relative">
            <Navigation />
            <main className="flex-1 w-full min-h-screen p-6 md:p-12 lg:p-16 pb-32 md:pb-16 overflow-y-auto">
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
