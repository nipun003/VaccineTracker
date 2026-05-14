'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      // Redirect based on user role
      const userRole = localStorage.getItem('authUser');
      if (userRole) {
        const parsedUser = JSON.parse(userRole);
        const role = parsedUser.role?.toUpperCase() || '';
        const isAdminOrHospital = role === 'ROLE_ADMIN' || role === 'ROLE_HOSPITAL' || role === 'HOSPITAL' || role === 'ADMIN';
        const redirectPath = isAdminOrHospital ? '/admin/dashboard' : '/parent/dashboard';
        router.push(redirectPath);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        {/* Login Card */}
        <div className="bg-card rounded-lg border border-border p-8 shadow-sm">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground">VaccineTrack</h1>
            <p className="text-muted-foreground mt-2">Healthcare Vaccination Management</p>
          </div>

          {/* Info Box */}
          <div className="bg-secondary/10 border border-secondary rounded-lg p-4 mb-6">
            <p className="text-sm text-foreground">
              <span className="font-semibold">Hospitals & Healthcare Professionals:</span> Sign in with your hospital admin account
            </p>
            <p className="text-sm text-foreground mt-2">
              <span className="font-semibold">Parents & Guardians:</span> Sign in with your parent account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-destructive/10 border border-destructive text-destructive rounded px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="admin@hospital.com or parent@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Sign Up Links */}
          <div className="mt-8 space-y-3 border-t border-border pt-6">
            <div>
              <p className="text-sm text-muted-foreground mb-2">New hospital or clinic?</p>
              <Link href="/auth/register?role=hospital" className="block">
                <Button variant="outline" className="w-full">
                  Hospital Registration
                </Button>
              </Link>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Parent or guardian?</p>
              <Link href="/auth/register?role=parent" className="block">
                <Button variant="outline" className="w-full">
                  Parent Registration
                </Button>
              </Link>
            </div>
          </div>


        </div>
      </div>
    </div>
  );
}
