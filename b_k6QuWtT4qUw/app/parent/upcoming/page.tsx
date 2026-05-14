'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  Loader2,
  Syringe,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface VaccineLog {
  id: number;
  date: string;
  status: string;
  ageMonths?: number;
  vaccine?: { vaccineName: string; description?: string };
  child?: { childName: string; parentName: string };
}

export default function UpcomingPage() {
  const [logs, setLogs] = useState<VaccineLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const children = await apiClient.getChildren();
        const allLogs: VaccineLog[] = [];

        for (const child of children) {
          const dashboard = await apiClient.getParentDashboard(String(child.id));
          const upcoming: VaccineLog[] = dashboard?.upcoming || [];
          allLogs.push(...upcoming);
        }

        allLogs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setLogs(allLogs);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load vaccination schedule');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueLogs = logs.filter((l) => l.status !== 'COMPLETED' && new Date(l.date) < today);
  const dueSoonLogs = logs.filter((l) => l.status !== 'COMPLETED' && new Date(l.date) >= today);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-64">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading vaccination schedule...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="text-center text-destructive">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-1">Upcoming Vaccinations</h1>
        <p className="text-muted-foreground">
          Keep track of your children&apos;s vaccination schedule
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Card className="p-5 flex items-center gap-4 border-red-100 bg-red-50/40">
          <div className="p-3 rounded-xl bg-red-100 text-red-600">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-500 mb-0.5">Overdue</p>
            <p className="text-2xl font-bold text-red-700">{overdueLogs.length}</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4 border-amber-100 bg-amber-50/40">
          <div className="p-3 rounded-xl bg-amber-100 text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-500 mb-0.5">Due Soon</p>
            <p className="text-2xl font-bold text-amber-700">{dueSoonLogs.length}</p>
          </div>
        </Card>
      </div>

      {/* Vaccine list */}
      {logs.length === 0 ? (
        <Card className="p-12 text-center">
          <Syringe className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h3 className="text-lg font-semibold mb-1">No upcoming vaccinations</h3>
          <p className="text-muted-foreground text-sm">
            Vaccination schedule will appear here once a child is registered.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden border-border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Vaccine</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Child</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Due Date</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((log) => {
                  const isOverdue = log.status !== 'COMPLETED' && new Date(log.date) < today;

                  return (
                    <tr
                      key={log.id}
                      className={`transition-colors hover:bg-muted/10 ${
                        isOverdue ? 'bg-red-50/40' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg shrink-0 ${
                            isOverdue ? 'bg-red-100 text-red-500' : 'bg-blue-100 text-blue-600'
                          }`}>
                            <Syringe className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground text-sm">
                              {log.vaccine?.vaccineName || `Vaccine #${log.id}`}
                            </p>
                            {log.ageMonths !== undefined && (
                              <p className="text-xs text-muted-foreground">{log.ageMonths} months</p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-foreground">{log.child?.childName || '—'}</p>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                          <span className={isOverdue ? 'text-red-600 font-semibold' : 'text-foreground'}>
                            {formatDate(log.date)}
                          </span>
                        </div>
                        {isOverdue && (
                          <p className="text-xs text-red-500 mt-0.5 font-medium">Overdue</p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {isOverdue ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                            <AlertCircle className="w-3 h-3" />
                            Overdue
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                            <Clock className="w-3 h-3" />
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
