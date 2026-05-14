'use client';

import { Card } from '@/components/ui/card';
import { Users, Syringe, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await apiClient.getAdminDashboard();
        setDashboardData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
        console.error('[v0] Dashboard error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = [
    {
      label: 'Total Children',
      value: dashboardData?.totalChildren || '0',
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Total Vaccines',
      value: dashboardData?.totalVaccines || '0',
      icon: Syringe,
      color: 'bg-green-100 text-green-600',
    },
    {
      label: 'Completed',
      value: dashboardData?.completedVaccinations || '0',
      icon: CheckCircle,
      color: 'bg-emerald-100 text-emerald-600',
    },
    {
      label: 'Overdue',
      value: dashboardData?.overdueCount || '0',
      icon: AlertCircle,
      color: 'bg-red-100 text-red-600',
    },
  ];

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
        <p className="text-muted-foreground">Welcome back! Here&apos;s your vaccination overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {dashboardData?.recentActivity && dashboardData.recentActivity.length > 0 ? (
              dashboardData.recentActivity.map((activity: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">Vaccination recorded</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.childName || 'Unknown'} - {activity.vaccineName || 'Vaccine'}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {activity.timestamp ? new Date(activity.timestamp).toLocaleDateString('en-US') : 'N/A'}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground">No recent activity</div>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Button asChild className="w-full">
              <Link href="/admin/children">Add Child</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/vaccines">Add Vaccine</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/vaccine-logs">Record Vaccination</Link>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
