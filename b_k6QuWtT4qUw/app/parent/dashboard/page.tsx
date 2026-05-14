'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, History, FileText } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';

export default function ParentDashboard() {
  const [children, setChildren] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const childrenData = await apiClient.getChildren();
        setChildren(childrenData);
        
        // If there are children, fetch dashboard for first child
        if (childrenData.length > 0) {
          const dashboard = await apiClient.getParentDashboard(childrenData[0].id);
          setDashboardData(dashboard);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
        console.error('[v0] Dashboard error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const upcomingCount = dashboardData?.upcoming?.length || 0;
  const completedCount = dashboardData?.history?.length || 0;

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-center text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="text-center text-destructive">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Welcome! Here&apos;s your vaccination overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Upcoming Vaccinations</p>
              <p className="text-3xl font-bold text-foreground">{upcomingCount}</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
          <Button asChild size="sm" className="w-full" variant="outline">
            <Link href="/parent/upcoming">View Details</Link>
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Completed</p>
              <p className="text-3xl font-bold text-foreground">{completedCount}</p>
            </div>
            <div className="p-3 rounded-lg bg-emerald-100 text-emerald-600">
              <History className="w-6 h-6" />
            </div>
          </div>
          <Button asChild size="sm" className="w-full" variant="outline">
            <Link href="/parent/history">View History</Link>
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Certificates</p>
              <p className="text-3xl font-bold text-foreground">{children.length > 0 ? 'Available' : 'None'}</p>
            </div>
            <div className="p-3 rounded-lg bg-amber-100 text-amber-600">
              <FileText className="w-6 h-6" />
            </div>
          </div>
          <Button asChild size="sm" className="w-full" variant="outline" disabled={children.length === 0}>
            <Link href="/parent/certificate">Download</Link>
          </Button>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-foreground mb-4">Your Children</h2>
          {children.length === 0 ? (
            <div className="text-sm text-muted-foreground">No children registered yet</div>
          ) : (
            <div className="space-y-4">
              {children.map((child) => {
                const age = child.dob 
                  ? Math.floor((new Date().getTime() - new Date(child.dob).getTime()) / (1000 * 60 * 60 * 24 * 365))
                  : 0;
                
                return (
                  <div
                    key={child.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-semibold text-primary">{child.childName?.charAt(0) || '?'}</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{child.childName}</p>
                        <p className="text-sm text-muted-foreground">{age} years old</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/parent/dashboard?childId=${child.id}`}>View Vaccines</Link>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Button asChild className="w-full">
              <Link href="/parent/upcoming">Check Upcoming</Link>
            </Button>
            <Button asChild variant="outline" className="w-full" disabled={children.length === 0}>
              <Link href="/parent/certificate">Get Certificate</Link>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
