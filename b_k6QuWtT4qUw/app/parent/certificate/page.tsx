'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, Loader2, Award } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface Child {
  id: number;
  childName: string;
  dob: string;
}

interface VaccineLog {
  id: number;
  vaccine: {
    id: number;
    vaccineName: string;
  };
  date: string;
  status: string;
}

interface ChildWithLogs extends Child {
  completedVaccines: VaccineLog[];
}

export default function CertificatePage() {
  const [childrenWithLogs, setChildrenWithLogs] = useState<ChildWithLogs[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const childrenData = await apiClient.getChildren();
        
        // Fetch logs for each child
        const childrenLogsPromises = childrenData.map(async (child: Child) => {
          try {
            const dashboardData = await apiClient.getParentDashboard(String(child.id));
            return {
              ...child,
              completedVaccines: dashboardData.history || []
            };
          } catch (e) {
            console.error(`Failed to fetch logs for child ${child.id}`, e);
            return { ...child, completedVaccines: [] };
          }
        });

        const fullData = await Promise.all(childrenLogsPromises);
        setChildrenWithLogs(fullData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load children');
        console.error('[v0] Certificate page error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDownloadSingle = async (childId: number, childName: string, logId: number, vaccineName: string) => {
    const downloadKey = `${childId}-${logId}`;
    setDownloading(downloadKey);
    try {
      const blob = await apiClient.getPdfCertificateForLog(String(childId), String(logId));
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate_${childName.replace(/\s+/g, '_')}_${vaccineName.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[v0] Download error:', err);
      alert('Failed to download certificate. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadAll = async (childId: number, childName: string) => {
    const downloadKey = `${childId}-all`;
    setDownloading(downloadKey);
    try {
      const blob = await apiClient.getPdfCertificate(String(childId));
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate_${childName.replace(/\s+/g, '_')}_All.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[v0] Download error:', err);
      alert('Failed to download certificate. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-64">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading certificates...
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

  // Count total completed vaccines across all children
  const totalCertificates = childrenWithLogs.reduce((acc, curr) => acc + curr.completedVaccines.length, 0);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Vaccination Certificates</h1>
        <p className="text-muted-foreground">Download vaccination certificates for specific completed vaccines</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Vaccines Taken</p>
              <p className="text-3xl font-bold text-foreground">{totalCertificates}</p>
            </div>
            <div className="p-3 rounded-lg bg-amber-100 text-amber-600">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <p className="text-2xl font-bold text-primary">
                {totalCertificates > 0 ? 'Ready to Download' : 'No Vaccines Taken'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Format</p>
              <p className="text-2xl font-bold text-foreground">PDF</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">Your Certificates</h2>

        {childrenWithLogs.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No certificates available yet</p>
            <p className="text-sm text-muted-foreground">
              Certificates will be generated once vaccinations are recorded
            </p>
          </Card>
        ) : (
          childrenWithLogs.map((child) => {
            const age = child.dob
              ? Math.floor(
                  (new Date().getTime() - new Date(child.dob).getTime()) /
                    (1000 * 60 * 60 * 24 * 365)
                )
              : 0;
              
            const isDownloadingAll = downloading === `${child.id}-all`;

            return (
              <Card key={child.id} className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 pb-6 border-b">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{child.childName}</h3>
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <p><span className="font-medium text-foreground">Age:</span> {age} years old</p>
                      <p><span className="font-medium text-foreground">DOB:</span> {new Date(child.dob).toLocaleDateString()}</p>
                    </div>
                  </div>
                  
                  {child.completedVaccines.length > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => handleDownloadAll(child.id, child.childName)}
                      disabled={isDownloadingAll}
                      className="flex items-center gap-2"
                    >
                      {isDownloadingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                      Download Complete History
                    </Button>
                  )}
                </div>

                <div>
                  <h4 className="text-md font-medium mb-4 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    Individual Vaccine Certificates
                  </h4>
                  
                  {child.completedVaccines.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">No completed vaccines available for download yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {child.completedVaccines.map((log) => {
                        const isDownloadingLog = downloading === `${child.id}-${log.id}`;
                        return (
                          <div key={log.id} className="flex flex-wrap items-center justify-between p-4 bg-secondary/20 rounded-md gap-4">
                            <div>
                              <p className="font-medium text-foreground">{log.vaccine.vaccineName}</p>
                              <p className="text-xs text-muted-foreground">Administered on: {log.date}</p>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => handleDownloadSingle(child.id, child.childName, log.id, log.vaccine.vaccineName)}
                              disabled={isDownloadingLog}
                              className="flex items-center gap-2"
                            >
                              {isDownloadingLog ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                              Download
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>

      <Card className="mt-8 p-6 border-blue-200 bg-blue-50">
        <h3 className="font-semibold text-blue-900 mb-2">Notice on Certificates</h3>
        <p className="text-sm text-blue-800 mb-4">
          You can now download dedicated certificates for each specific vaccine administered. A full history certificate is also available.
        </p>
      </Card>
    </div>
  );
}
