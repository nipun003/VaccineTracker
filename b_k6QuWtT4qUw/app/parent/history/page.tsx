'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { CheckCircle, Calendar, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface VaccineLog {
  id: number;
  date: string;
  status: string;
  vaccine?: { vaccineName: string };
  child?: { childName: string };
}

export default function HistoryPage() {
  const [history, setHistory] = useState<VaccineLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const children = await apiClient.getChildren();
        const allHistory: VaccineLog[] = [];

        for (const child of children) {
          const dashboard = await apiClient.getParentDashboard(String(child.id));
          const logs: VaccineLog[] = dashboard?.history || [];
          allHistory.push(...logs);
        }

        setHistory(allHistory);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load vaccination history');
        console.error('[v0] History error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Group by child name
  const grouped = history.reduce(
    (acc, record) => {
      const name = record.child?.childName || 'Unknown';
      const group = acc.find((g) => g.child === name);
      if (group) {
        group.records.push(record);
      } else {
        acc.push({ child: name, records: [record] });
      }
      return acc;
    },
    [] as { child: string; records: VaccineLog[] }[]
  );

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-64">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading vaccination history...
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
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Vaccination History</h1>
        <p className="text-muted-foreground">Complete record of all vaccinations administered</p>
      </div>

      {history.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No vaccination records found</p>
        </Card>
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <div key={group.child}>
              <h2 className="text-xl font-semibold text-foreground mb-4">{group.child}</h2>
              <div className="space-y-3">
                {group.records.map((record) => (
                  <Card key={record.id} className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-emerald-100 text-emerald-600">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-foreground">
                            {record.vaccine?.vaccineName || `Vaccine #${record.id}`}
                          </h3>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            {record.date}
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <p>
                            <span className="font-medium text-foreground">Status:</span>{' '}
                            <span className="text-emerald-600 font-medium">{record.status}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
