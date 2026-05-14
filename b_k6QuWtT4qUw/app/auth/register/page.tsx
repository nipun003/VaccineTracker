'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export default function RegisterPage() {
  const [userType, setUserType] = useState<'parent' | 'admin' | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    hospitalName: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    try {
      const registrationData = {
        email: formData.email,
        password: formData.password,
        name: formData.name,
        phone: formData.phone,
        role: userType === 'admin' ? 'ROLE_ADMIN' : 'ROLE_PARENT',
        ...(userType === 'admin' && { hospitalName: formData.hospitalName, address: formData.address }),
      };

      await register(registrationData);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!userType) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-md">
          <div className="bg-card rounded-lg border border-border p-8 shadow-sm">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-foreground">VaccineTrack</h1>
              <p className="text-muted-foreground mt-2">Create your account</p>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">Who are you?</p>
              
              <button
                onClick={() => setUserType('parent')}
                className="w-full p-4 border border-border rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors text-left"
              >
                <div className="font-semibold">Parent</div>
                <div className="text-sm text-muted-foreground">Track your child&apos;s vaccinations</div>
              </button>

              <button
                onClick={() => setUserType('admin')}
                className="w-full p-4 border border-border rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors text-left"
              >
                <div className="font-semibold">Healthcare Professional</div>
                <div className="text-sm text-muted-foreground">Manage hospital vaccinations</div>
              </button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link href="/auth/login" className="text-primary hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-lg border border-border p-8 shadow-sm">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground">VaccineTrack</h1>
            <p className="text-muted-foreground mt-2">
              {userType === 'admin' ? 'Register as Healthcare Professional' : 'Register as Parent'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-destructive/10 border border-destructive text-destructive rounded px-4 py-3">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-foreground">
                Full Name
              </label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleInputChange}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email Address
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleInputChange}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="phone" className="text-sm font-medium text-foreground">
                Phone Number
              </label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={handleInputChange}
                disabled={isLoading}
                required
              />
            </div>

            {userType === 'admin' && (
              <>
                <div className="space-y-2">
                  <label htmlFor="hospitalName" className="text-sm font-medium text-foreground">
                    Hospital Name
                  </label>
                  <Input
                    id="hospitalName"
                    name="hospitalName"
                    type="text"
                    placeholder="City Hospital"
                    value={formData.hospitalName}
                    onChange={handleInputChange}
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="address" className="text-sm font-medium text-foreground">
                    Hospital Address
                  </label>
                  <Input
                    id="address"
                    name="address"
                    type="text"
                    placeholder="123 Medical St, City"
                    value={formData.address}
                    onChange={handleInputChange}
                    disabled={isLoading}
                    required
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                disabled={isLoading}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setUserType(null)}
              className="flex-1 px-4 py-2 text-sm border border-border rounded hover:bg-muted transition-colors"
            >
              Back
            </button>
            <div className="flex-1 text-right text-sm text-muted-foreground pt-2">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
