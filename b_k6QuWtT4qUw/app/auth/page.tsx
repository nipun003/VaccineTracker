import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AuthPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">VaccineTrack</h1>
          <p className="text-xl text-muted-foreground">Healthcare Vaccination Management System</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Hospital Card */}
          <Link href="/auth/login">
            <div className="h-full bg-card rounded-lg border border-border p-8 hover:border-primary hover:shadow-lg transition-all cursor-pointer">
              <div className="flex flex-col h-full">
                <div className="mb-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Hospital Admin</h2>
                <p className="text-muted-foreground mb-6 flex-grow">Manage vaccines, track children, and monitor vaccination records</p>
                <Button className="w-full">Sign In as Hospital</Button>
              </div>
            </div>
          </Link>

          {/* Parent Card */}
          <Link href="/auth/login">
            <div className="h-full bg-card rounded-lg border border-border p-8 hover:border-accent hover:shadow-lg transition-all cursor-pointer">
              <div className="flex flex-col h-full">
                <div className="mb-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10">
                    <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-2a6 6 0 0112 0v2zm0 0h6v-2a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Parent / Guardian</h2>
                <p className="text-muted-foreground mb-6 flex-grow">Track your child&apos;s vaccinations and receive reminders</p>
                <Button className="w-full">Sign In as Parent</Button>
              </div>
            </Link>
          </div>

          {/* Sign Up Section */}
          <div className="mt-12 text-center">
            <p className="text-muted-foreground mb-4">Don&apos;t have an account yet?</p>
            <div className="flex gap-4 justify-center">
              <Link href="/auth/register?role=hospital">
                <Button variant="outline">Register Hospital</Button>
              </Link>
              <Link href="/auth/register?role=parent">
                <Button variant="outline">Register as Parent</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
