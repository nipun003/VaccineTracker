'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CheckCircle,
  Clock,
  Plus,
  X,
  Loader2,
  Search,
  AlertCircle,
  Syringe,
} from 'lucide-react';
import axios from 'axios';

// ─── Direct API calls (bypasses any caching issues) ───
const API = 'http://localhost:8080';

function getToken() {
  if (typeof window !== 'undefined') return localStorage.getItem('authToken');
  return null;
}

function authHeaders() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchLogs() {
  const res = await axios.get(`${API}/admin/log/filter`, { headers: authHeaders() });
  return res.data;
}

async function fetchChildren() {
  const res = await axios.get(`${API}/child`, { headers: authHeaders() });
  return res.data;
}

async function fetchVaccines() {
  const res = await axios.get(`${API}/vaccine`, { headers: authHeaders() });
  return res.data;
}

async function addVaccineLog(payload: { childId: number; vaccineId: number; date: string; status: string }) {
  console.log('[VaxLog] POST /admin/log/add →', payload);
  const res = await axios.post(`${API}/admin/log/add`, payload, { 
    headers: authHeaders()
  });
  console.log('[VaxLog] POST Response:', res.status, res.data);
  return res.data;
}

async function markComplete(id: string) {
  console.log('[VaxLog] PUT /admin/log/complete/' + id);
  const res = await axios.put(`${API}/admin/log/complete/${id}`, {}, { headers: authHeaders() });
  console.log('[VaxLog] PUT response:', res.status, res.data);
  return res.data;
}

// ─── Types ───
interface VaccineLog {
  id: string;
  date: string;
  status: string;
  ageMonths?: number;
  vaccine?: { id: string; vaccineName: string; description?: string; price?: number; ageMonths?: number };
  child?: { id: string; childName: string; parentName: string; parentEmail?: string; contact?: string };
}

export default function VaccineLogsPage() {
  const [logs, setLogs] = useState<VaccineLog[]>([]);
  const [children, setChildren] = useState<any[]>([]);
  const [vaccines, setVaccines] = useState<any[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [formData, setFormData] = useState({
    childId: '',
    vaccineId: '',
    date: '',
  });

  /* ── Load data ─────────────────────────────────────── */
  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [logsData, childrenData, vaccinesData] = await Promise.all([
        fetchLogs(),
        fetchChildren(),
        fetchVaccines(),
      ]);
      console.log('[VaxLog] Loaded logs:', logsData?.length, 'children:', childrenData?.length, 'vaccines:', vaccinesData?.length);
      setLogs(Array.isArray(logsData) ? logsData : []);
      setChildren(Array.isArray(childrenData) ? childrenData : []);
      setVaccines(Array.isArray(vaccinesData) ? vaccinesData : []);
      setError(null);
    } catch (err: any) {
      console.error('[VaxLog] Load error:', err?.response?.status, err?.message);
      setError(err?.response?.data?.message || err?.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  /* ── Add new log ───────────────────────────────────── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.childId || !formData.vaccineId || !formData.date) {
      setError('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const payload = {
        childId: parseInt(formData.childId),
        vaccineId: parseInt(formData.vaccineId),
        date: formData.date,
        status: 'PENDING',
      };

      const result = await addVaccineLog(payload);
      console.log('[VaxLog] Full Result Object:', result);

      // Check if we got a valid ID (as string or number)
      const hasId = result && (result.id !== undefined || result.ID !== undefined);
      
      if (!hasId) {
        console.error('[VaxLog] Missing ID in response. Full result:', result);
        const rawResponse = typeof result === 'string' ? result : JSON.stringify(result);
        setError(`Backend did not return an ID. Response was: ${rawResponse}`);
        return;
      }

      // Refresh the full list from database
      await loadAll();
      setFormData({ childId: '', vaccineId: '', date: '' });
      setShowForm(false);
      setSuccessMsg(`Vaccine log #${result.id} added successfully!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      console.error('[VaxLog] Add error:', err?.response?.status, err?.response?.data, err?.message);
      const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message || 'Failed to save';
      setError(`Failed to add vaccine log: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  };

  /* ── Mark as completed ─────────────────────────────── */
  const handleMarkComplete = async (id: string) => {
    setMarkingId(id);
    setError(null);
    setSuccessMsg(null);

    try {
      const result = await markComplete(id);

      if (result && result.status === 'COMPLETED') {
        setLogs((prev) =>
          prev.map((log) => (log.id === id ? { ...log, status: 'COMPLETED' } : log))
        );
        setSuccessMsg('Vaccination marked as completed!');
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError('Unexpected response from server');
      }
    } catch (err: any) {
      console.error('[VaxLog] Mark complete error:', err?.response?.status, err?.message);
      setError(err?.response?.data?.message || err?.message || 'Failed to update status');
    } finally {
      setMarkingId(null);
    }
  };

  /* ── Filtered logs ─────────────────────────────────── */
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        log.child?.childName?.toLowerCase().includes(q) ||
        log.vaccine?.vaccineName?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [logs, searchQuery, statusFilter]);

  const completedCount = logs.filter((l) => l.status === 'COMPLETED').length;
  const pendingCount = logs.length - completedCount;

  const formatDate = (d: string) => {
    try {
      const date = new Date(d);
      if (isNaN(date.getTime())) return d;
      return date.toLocaleDateString('en-GB', { // en-GB uses DD/MM/YYYY
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).replace(/\//g, '-'); // Change / to - for DD-MM-YYYY
    } catch { return d; }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">

      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Vaccine Logs</h1>
          <p className="text-muted-foreground">Track and manage vaccination records. Mark pending vaccines as completed.</p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="gap-2 shrink-0">
            <Plus className="w-4 h-4" />
            Add Record
          </Button>
        )}
      </div>

      {/* Add Record Form */}
      {showForm && (
        <Card className="p-6 mb-8 border border-primary/20 bg-primary/5">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-bold text-foreground">Add New Vaccine Log</h2>
            <button onClick={() => { setShowForm(false); setError(null); }} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Child *</label>
                <select
                  value={formData.childId}
                  onChange={(e) => setFormData((p) => ({ ...p, childId: e.target.value }))}
                  className="w-full h-10 px-3 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary outline-none"
                  required
                >
                  <option value="">Select Child...</option>
                  {children.map((c) => (
                    <option key={c.id} value={c.id}>{c.childName} — {c.parentName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Vaccine *</label>
                <select
                  value={formData.vaccineId}
                  onChange={(e) => setFormData((p) => ({ ...p, vaccineId: e.target.value }))}
                  className="w-full h-10 px-3 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary outline-none"
                  required
                >
                  <option value="">Select Vaccine...</option>
                  {vaccines.map((v) => (
                    <option key={v.id} value={v.id}>{v.vaccineName} ({v.ageMonths}m)</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Date *</label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData((p) => ({ ...p, date: e.target.value }))}
                  required
                  className="h-10 border-border"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={isSaving} className="min-w-[130px]">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                {isSaving ? 'Saving...' : 'Save Record'}
              </Button>
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setError(null); }} disabled={isSaving}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <Card className="p-5 flex items-center gap-4 border-amber-100 bg-amber-50/40">
          <div className="p-3 rounded-xl bg-amber-100 text-amber-600"><Clock className="w-5 h-5" /></div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-500 mb-0.5">Pending</p>
            <p className="text-3xl font-bold text-amber-700">{pendingCount}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 border-emerald-100 bg-emerald-50/40">
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600"><CheckCircle className="w-5 h-5" /></div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500 mb-0.5">Completed</p>
            <p className="text-3xl font-bold text-emerald-700">{completedCount}</p>
          </div>
        </Card>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by child or vaccine name..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 h-10 border-border" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 px-3 bg-background border border-border rounded-md text-sm focus:outline-none">
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending Only</option>
          <option value="COMPLETED">Completed Only</option>
        </select>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}
      {error && (
        <div className="mb-5 p-4 bg-destructive/10 text-destructive rounded-lg border border-destructive/20 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {/* Table */}
      <Card className="overflow-hidden border-border bg-card">
        {isLoading ? (
          <div className="p-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading vaccine logs...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-16 text-center">
            <Syringe className="w-8 h-8 text-muted-foreground opacity-50 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-1">No records found</h3>
            <p className="text-muted-foreground text-sm">
              {searchQuery || statusFilter !== 'ALL' ? 'Try adjusting your search or filter.' : 'Add a new vaccine log to get started.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Child</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Vaccine</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                  <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLogs.map((log) => {
                  const isCompleted = log.status === 'COMPLETED';
                  const isMarking = markingId === log.id;
                  return (
                    <tr key={log.id} className={`transition-colors hover:bg-muted/10 ${isCompleted ? 'bg-emerald-50/20' : ''}`}>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-foreground text-sm">{log.child?.childName || 'N/A'}</p>
                        <p className="text-xs text-muted-foreground">Parent: {log.child?.parentName || '—'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Syringe className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span className="font-medium text-foreground text-sm">{log.vaccine?.vaccineName || 'Unknown'}</span>
                        </div>
                        {log.vaccine?.ageMonths !== undefined && (
                          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full mt-1 inline-block">{log.vaccine.ageMonths} months</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground font-medium">{formatDate(log.date)}</td>
                      <td className="px-6 py-4">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                            <CheckCircle className="w-3 h-3" /> Completed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                            <CheckCircle className="w-4 h-4" /> Done
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleMarkComplete(String(log.id))}
                            disabled={isMarking || isSaving}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                          >
                            {isMarking ? (
                              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Updating...</>
                            ) : (
                              <><CheckCircle className="w-3.5 h-3.5" /> Mark as Completed</>
                            )}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
