"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Heart } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'counselor'>('student');
  const [selectedUser, setSelectedUser] = useState<string>('s1');
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Demo login logic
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

    localStorage.setItem('userRole', role);
    localStorage.setItem('userName', name);
    localStorage.setItem('userId', id);
    router.push(`/dashboard/${role}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-none shadow-2xl bg-white/80 backdrop-blur-md">
        <CardHeader className="space-y-1 flex flex-col items-center">
          <Link href="/">
            <Heart className="h-12 w-12 text-primary fill-primary mb-4" />
          </Link>
          <CardTitle className="text-2xl font-bold text-secondary">Welcome Back</CardTitle>
          <CardDescription>
            Select your account to sign in to Kamustahan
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
            <Button type="submit" className="w-full">Sign In</Button>
            <p className="text-sm text-center text-muted-foreground">
              Don't have an account? <Link href="/register" className="text-primary hover:underline">Register</Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}