"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Heart } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  const [role, setRole] = useState<'student' | 'counselor'>('student');
  const router = useRouter();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 md:p-12">
      <Card className="w-full max-w-md border-none shadow-2xl bg-white/80 backdrop-blur-md">
        <CardHeader className="space-y-1 flex flex-col items-center">
          <Link href="/">
            <Heart className="h-12 w-12 text-primary fill-primary mb-4" />
          </Link>
          <CardTitle className="text-2xl font-bold text-secondary">Join Kamustahan</CardTitle>
          <CardDescription>
            Create an account to start tracking your well-being
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="Juan Dela Cruz" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" required />
            </div>
            <div className="grid gap-2">
              <Label>Register as...</Label>
              <div className="flex gap-4">
                <Button 
                  type="button" 
                  variant={role === 'student' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setRole('student')}
                >
                  Student
                </Button>
                <Button 
                  type="button" 
                  variant={role === 'counselor' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setRole('counselor')}
                >
                  Counselor
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full">Sign Up</Button>
            <p className="text-sm text-center text-muted-foreground">
              Already have an account? <Link href="/login" className="text-primary hover:underline">Log In</Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
