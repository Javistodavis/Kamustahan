"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Heart, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'counselor'>('student');
  const [selectedUser, setSelectedUser] = useState<string>('s1');
  const [isRedirecting, setIsRedirecting] = useState(false);
  const router = useRouter();
  const { login, user, isLoading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!isLoading && user) {
      router.push(`/dashboard/${user.role}`);
    }
  }, [user, isLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRedirecting(true);
    
    let name = '';
    let id = selectedUser;

    if (role === 'student') {
      name = 'Juan Dela Cruz';
      id = 's1';
    } else {
      if (selectedUser === 'c1') name = 'Dr. Maria Clara';
      else if (selectedUser === 'c2') name = 'Dr. Aris Rodriguez';
      else name = 'Counselor';
    }

    login({ id, name, role });
    router.push(`/dashboard/${role}`);
  };

  if (isLoading || isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-muted/20">
      <Card className="w-full max-w-md border-none shadow-2xl bg-white/90 backdrop-blur-md">
        <CardHeader className="space-y-1 flex flex-col items-center">
          <Link href="/">
            <Heart className="h-12 w-12 text-primary fill-primary mb-4" />
          </Link>
          <CardTitle className="text-2xl font-bold text-secondary">Welcome Back</CardTitle>
          <CardDescription>
            Sign in to your Kamustahan account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
              <Label>I am a...</Label>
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

            {role === 'counselor' && (
              <div className="grid gap-2">
                <Label>Select Counselor Account</Label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a counselor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="c1">Dr. Maria Clara</SelectItem>
                    <SelectItem value="c2">Dr. Aris Rodriguez</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full py-6 text-lg">Sign In</Button>
            <p className="text-sm text-center text-muted-foreground">
              Don't have an account? <Link href="/register" className="text-primary hover:underline">Register</Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
