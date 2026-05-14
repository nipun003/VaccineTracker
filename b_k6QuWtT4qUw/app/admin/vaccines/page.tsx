'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Edit2, Plus, X } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface Vaccine {
  id: string;
  vaccineName: string;
  description: string;
  price: number;
  ageMonths: number;
}

export default function VaccinesPage() {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    vaccineName: '',
    description: '',
    price: '',
    ageMonths: '',
  });

  useEffect(() => {
    const fetchVaccines = async () => {
      try {
        const data = await apiClient.getVaccines();
        setVaccines(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load vaccines');
        console.error('[v0] Error loading vaccines:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVaccines();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ vaccineName: '', description: '', price: '', ageMonths: '' });
    setShowForm(false);
    setEditingId(null);
    setError(null);
  };

  const handleAddVaccine = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const vaccineData = {
        vaccineName: formData.vaccineName,
        description: formData.description,
        price: parseFloat(formData.price),
        ageMonths: parseInt(formData.ageMonths),
      };

      if (editingId) {
        // Update existing vaccine
        const updated = await apiClient.updateVaccine(editingId, vaccineData);
        setVaccines(vaccines.map((v) => (v.id === editingId ? updated : v)));
      } else {
        // Add new vaccine
        const newVaccine = await apiClient.createVaccine(vaccineData);
        setVaccines([...vaccines, newVaccine]);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save vaccine');
      console.error('[v0] Error saving vaccine:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (vaccine: Vaccine) => {
    setFormData({
      vaccineName: vaccine.vaccineName,
      description: vaccine.description,
      price: vaccine.price.toString(),
      ageMonths: vaccine.ageMonths?.toString() || '',
    });
    setEditingId(vaccine.id);
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this vaccine?')) return;

    try {
      await apiClient.deleteVaccine(id);
      setVaccines(vaccines.filter((v) => v.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete vaccine');
      console.error('[v0] Error deleting vaccine:', err);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Vaccines</h1>
          <p className="text-muted-foreground">Manage available vaccines in your hospital</p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Vaccine
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="p-6 mb-8 border border-primary/20 bg-primary/5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              {editingId ? 'Edit Vaccine' : 'Add New Vaccine'}
            </h2>
            <button
              onClick={resetForm}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleAddVaccine} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Vaccine Name</label>
                <Input
                  name="vaccineName"
                  placeholder="e.g., BCG"
                  value={formData.vaccineName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Price (₹)</label>
                <Input
                  name="price"
                  type="number"
                  step="0.01"
                  placeholder="500"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Description</label>
              <textarea
                name="description"
                placeholder="Vaccine description..."
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-border rounded-md p-2 text-sm bg-background text-foreground"
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Recommended Age (Months)</label>
              <Input
                name="ageMonths"
                type="number"
                placeholder="0"
                value={formData.ageMonths}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : editingId ? 'Update Vaccine' : 'Add Vaccine'}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm} disabled={isSaving}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading vaccines...</div>
        ) : error && !showForm ? (
          <div className="p-8 text-center text-destructive">{error}</div>
        ) : vaccines.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No vaccines added yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Vaccine Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Description</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Age (Months)</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Price</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vaccines.map((vaccine) => (
                  <tr key={vaccine.id} className="border-b border-border hover:bg-muted/50">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{vaccine.vaccineName}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{vaccine.description}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{vaccine.ageMonths}</td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">₹{vaccine.price}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(vaccine)}
                          title="Edit vaccine"
                          disabled={isSaving}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(vaccine.id)}
                          title="Delete vaccine"
                          disabled={isSaving}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
