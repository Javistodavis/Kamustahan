import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, ShieldCheck, Calendar, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-support');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-card w-full sticky top-0 z-50 shadow-sm">
        <Link className="flex items-center justify-center gap-2" href="/">
          <Heart className="h-6 w-6 text-primary fill-primary" />
          <span className="font-headline font-bold text-xl tracking-tight text-secondary">Kamustahan</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
          <Link className="text-sm font-medium hover:text-primary transition-colors hidden sm:block" href="#features">
            Features
          </Link>
          <Link href="/login">
            <Button variant="ghost" className="text-sm font-medium">Log In</Button>
          </Link>
          <Link href="/register">
            <Button className="text-sm font-medium shadow-md">Sign Up</Button>
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 flex items-center justify-center px-4 md:px-6">
          <div className="container">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none text-secondary">
                    Your well-being matters. <br/> Let's check in.
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Kamustahan is a safe space for students to reflect, share their mood, and connect with counselors when they need it most.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Link href="/register">
                    <Button size="lg" className="px-8 text-lg bg-primary hover:bg-primary/90 shadow-xl">
                      Get Started
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button size="lg" variant="outline" className="px-8 text-lg border-primary text-secondary">
                      View Demo
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="mx-auto flex items-center justify-center">
                <div className="relative w-full aspect-video overflow-hidden rounded-2xl shadow-2xl">
                   <Image
                    src={heroImage?.imageUrl || "https://picsum.photos/seed/kamustahan/1200/800"}
                    alt="Supportive Atmosphere"
                    fill
                    className="object-cover"
                    data-ai-hint="nature calm"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-card/30 flex justify-center px-4 md:px-6">
          <div className="container">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-secondary">Support Designed for You</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  We combine empathy with technology to ensure no student feels alone.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3">
              <Card className="border-none shadow-lg bg-white/50 backdrop-blur-sm hover:scale-105 transition-transform">
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                  <div className="p-3 bg-primary/20 rounded-full">
                    <Heart className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-secondary">Mood Check-ins</h3>
                  <p className="text-sm text-muted-foreground">Quick, daily check-ins to track your mental well-being and get instant AI reflections.</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-lg bg-white/50 backdrop-blur-sm hover:scale-105 transition-transform">
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                  <div className="p-3 bg-primary/20 rounded-full">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-secondary">AI Insights</h3>
                  <p className="text-sm text-muted-foreground">Personalized support using advanced AI to provide empathetic guidance based on your feelings.</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-lg bg-white/50 backdrop-blur-sm hover:scale-105 transition-transform">
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                  <div className="p-3 bg-primary/20 rounded-full">
                    <ShieldCheck className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-secondary">Secure & Private</h3>
                  <p className="text-sm text-muted-foreground">Your data is stored securely and only accessible by authorized school counselors.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-8 w-full shrink-0 items-center px-4 md:px-6 border-t bg-card">
        <p className="text-xs text-muted-foreground">© 2024 Kamustahan. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link className="text-xs hover:underline underline-offset-4" href="#">
            Terms of Service
          </Link>
          <Link className="text-xs hover:underline underline-offset-4" href="#">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
