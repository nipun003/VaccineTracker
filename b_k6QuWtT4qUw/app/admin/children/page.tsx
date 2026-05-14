'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Edit2, Plus, X } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface Child {
  id: string;
  childName: string;
  parentName: string;
  dob: string;
  contact: string;
  email?: string;
  address: string;
}

export default function ChildrenPage() {
  const [children, setChildren] = useState<Child[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    childName: '',
    parentName: '',
    dob: '',
    contact: '',
    parentEmail: '',
    address: '',
  });

  // Fetch children on mount
  useEffect(() => {
    const fetchChildren = async () => {
      try {
        const data = await apiClient.getChildren();
        setChildren(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load children');
        console.error('[v0] Error loading children:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChildren();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      childName: '',
      parentName: '',
      dob: '',
      contact: '',
      parentEmail: '',
      address: '',
    });
    setShowForm(false);
    setEditingId(null);
    setError(null);
  };

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      if (editingId) {
        // Update existing child via PUT /child/{id}
        const updated = await apiClient.updateChild(editingId, formData);
        setChildren(children.map((c) => (c.id === editingId ? updated : c)));
      } else {
        // Add new child
        const newChild = await apiClient.createChild(formData);
        setChildren([...children, newChild]);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save child');
      console.error('[v0] Error saving child:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (child: Child) => {
    setFormData({
      childName: child.childName,
      parentName: child.parentName,
      dob: child.dob,
      contact: child.contact,
      parentEmail: child.email || '',
      address: child.address,
    });
    setEditingId(child.id);
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this child?')) return;
    
    try {
      await apiClient.deleteChild(id);
      setChildren(children.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete child');
      console.error('[v0] Error deleting child:', err);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Children</h1>
          <p className="text-muted-foreground">Manage children in your hospital</p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Child
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="p-6 mb-8 border border-accent/20 bg-accent/5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              {editingId ? 'Edit Child' : 'Register Child'}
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
          <form onSubmit={handleAddChild} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Child Name</label>
                <Input
                  name="childName"
                  placeholder="Child name"
                  value={formData.childName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Date of Birth</label>
                <Input
                  name="dob"
                  type="date"
                  value={formData.dob}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Parent Name</label>
                <Input
                  name="parentName"
                  placeholder="Parent name"
                  value={formData.parentName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Contact Number</label>
                <Input
                  name="contact"
                  placeholder="+91-9876543210"
                  value={formData.contact}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Parent Email</label>
                <Input
                  name="parentEmail"
                  type="email"
                  placeholder="parent@example.com"
                  value={formData.parentEmail}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Address</label>
                <Input
                  name="address"
                  placeholder="Address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : editingId ? 'Update Child' : 'Add Child'}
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
          <div className="p-8 text-center text-muted-foreground">Loading children...</div>
        ) : error && !showForm ? (
          <div className="p-8 text-center text-destructive">{error}</div>
        ) : children.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No children registered yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Child Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Parent Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">DOB</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Contact</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {children.map((child) => (
                  <tr key={child.id} className="border-b border-border hover:bg-muted/50">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{child.childName}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{child.parentName}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(child.dob).toLocaleDateString('en-US')}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{child.contact}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(child)}
                          title="Edit child"
                          disabled={isSaving}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(child.id)}
                          title="Delete child"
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
