import React, { useState, useEffect } from 'react';
import { Tool, Condition, ToolStatus } from '../types';
import { fetchToolByIdApi, createToolApi, updateToolApi } from '../lib/api';
import { sanitizeInput } from '../lib/sanitize';
import { FormField } from '../components/shared/FormField';

interface AddEditToolPageProps {
  toolId?: string;
  onNavigate: (tab: string, param?: any) => void;
}

export const AddEditToolPage: React.FC<AddEditToolPageProps> = ({ toolId, onNavigate }) => {
  const isEditing = Boolean(toolId);
  const [loading, setLoading] = useState<boolean>(isEditing);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Power Tools');
  const [condition, setCondition] = useState<Condition>('GOOD');
  const [status, setStatus] = useState<ToolStatus>('AVAILABLE');
  const [quantityTotal, setQuantityTotal] = useState<number>(1);
  const [serialNumber, setSerialNumber] = useState('SN-8829-XP');
  const [notes, setNotes] = useState('');
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80'
  );

  // Error States
  const [nameError, setNameError] = useState<string | null>(null);
  const [quantityError, setQuantityError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing && toolId) {
      async function loadTool() {
        try {
          const t = await fetchToolByIdApi(toolId);
          setName(t.name);
          setCategory(t.category);
          setCondition(t.condition);
          setStatus(t.status);
          setQuantityTotal(t.quantityTotal);
          setSerialNumber(t.serialNumber || '');
          setNotes(t.notes || '');
          if (t.imageUrl) setImageUrl(t.imageUrl);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
      loadTool();
    }
  }, [isEditing, toolId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameError(null);
    setQuantityError(null);

    const cleanName = sanitizeInput(name);
    const cleanSerial = sanitizeInput(serialNumber);
    const cleanNotes = sanitizeInput(notes);

    let hasError = false;
    if (!cleanName) {
      setNameError('Tool name is required.');
      hasError = true;
    }

    if (quantityTotal < 0) {
      setQuantityError('Quantity cannot be a negative value.');
      hasError = true;
    }

    if (hasError) return;

    setSubmitting(true);
    try {
      const payload: Partial<Tool> = {
        name: cleanName,
        category,
        condition,
        status,
        quantityTotal,
        quantityAvailable: quantityTotal,
        serialNumber: cleanSerial,
        notes: cleanNotes,
        imageUrl,
      };

      if (isEditing && toolId) {
        await updateToolApi(toolId, payload);
        alert('Tool details updated successfully.');
        onNavigate('tool-detail', toolId);
      } else {
        const created = await createToolApi(payload);
        alert('New tool added to inventory.');
        onNavigate('tool-detail', created.id);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to save tool');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-20 pb-28 px-6 max-w-5xl mx-auto flex items-center justify-center min-h-[500px]">
        <span className="material-symbols-outlined animate-spin text-3xl text-primary">progress_activity</span>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-32 px-6 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <nav className="flex gap-4 mb-3 items-center">
          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors cursor-pointer text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Back to Inventory</span>
          </button>
        </nav>
        <h2 className="text-2xl font-bold text-on-surface">
          {isEditing ? 'Edit Tool Details' : 'Add New Tool'}
        </h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Enter the technical specifications and inventory status for the asset.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Details */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-xs space-y-6">
            <h3 className="text-base font-bold text-on-surface border-b border-surface-variant pb-3">
              General Information
            </h3>

            {/* Name */}
            <FormField label="Tool Name" required error={nameError}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Industrial Drill Press"
                className="w-full h-11 px-3.5 rounded-lg border border-outline-variant bg-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </FormField>

            {/* Category & Condition */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Category">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-outline-variant bg-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
                >
                  <option value="Power Tools">Power Tools</option>
                  <option value="Measuring">Measuring</option>
                  <option value="Cutting Tools">Cutting Tools</option>
                  <option value="Hand Tools">Hand Tools</option>
                  <option value="Generators">Generators</option>
                  <option value="Cleaning">Cleaning</option>
                </select>
              </FormField>

              <FormField label="Condition">
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as Condition)}
                  className="w-full h-11 px-3.5 rounded-lg border border-outline-variant bg-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
                >
                  <option value="NEW">Brand New</option>
                  <option value="GOOD">Excellent / Good</option>
                  <option value="FAIR">Fair (Standard Wear)</option>
                  <option value="NEEDS_REPAIR">Requires Maintenance</option>
                </select>
              </FormField>
            </div>

            {/* Serial Number (Focused State Styling Demo) */}
            <FormField label="Serial Number (Focused State)">
              <div className="relative">
                <input
                  type="text"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border-2 border-primary bg-white text-sm outline-none ring-2 ring-primary/10 shadow-xs"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-primary">
                  <span className="material-symbols-outlined text-[20px]">edit</span>
                </span>
              </div>
            </FormField>

            {/* Maintenance Notes */}
            <FormField label="Maintenance Notes">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Mention any specific calibration requirements or storage instructions..."
                className="w-full p-3.5 rounded-lg border border-outline-variant bg-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </FormField>
          </div>
        </div>

        {/* Right Column: Quantity & Upload */}
        <div className="lg:col-span-4 space-y-6">
          {/* Inventory Status Card */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Inventory Status
            </h3>

            {/* Quantity Error State Demo */}
            <FormField label="Stock Quantity" error={quantityError}>
              <input
                type="number"
                value={quantityTotal}
                onChange={(e) => setQuantityTotal(parseInt(e.target.value) || 0)}
                className={`w-full h-11 px-3.5 rounded-lg border text-sm outline-none ${
                  quantityError
                    ? 'border-2 border-error bg-error-container/10'
                    : 'border-outline-variant bg-white focus:border-primary'
                }`}
              />
            </FormField>

            <div className="space-y-2 pt-2 text-xs">
              <div className="flex justify-between items-center p-3 bg-surface-container-low rounded-lg border border-surface-variant">
                <span className="text-on-surface-variant font-medium">Min. Threshold</span>
                <span className="font-bold text-on-surface">02 Units</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-surface-container-low rounded-lg border border-surface-variant">
                <span className="text-on-surface-variant font-medium">Last Audited</span>
                <span className="font-bold text-on-surface">Today</span>
              </div>
            </div>
          </div>

          {/* Photo Picker */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-xs text-center border-dashed">
            <div
              onClick={() => {
                const url = prompt('Enter Image URL for tool photo:', imageUrl);
                if (url) setImageUrl(url);
              }}
              className="w-full aspect-square rounded-lg bg-surface-container-low flex flex-col items-center justify-center text-on-surface-variant cursor-pointer hover:bg-surface-container-high transition-colors p-4"
            >
              {imageUrl ? (
                <img src={imageUrl} alt="Tool preview" className="w-full h-full object-cover rounded-lg" />
              ) : (
                <>
                  <span className="material-symbols-outlined text-[48px] mb-2">add_a_photo</span>
                  <span className="text-xs font-bold">Upload Tool Image</span>
                  <span className="text-[10px] text-outline mt-1">Click to change URL</span>
                </>
              )}
            </div>
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex flex-col gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary-container transition-all active:scale-[0.98] shadow-sm cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Tool'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="w-full h-11 bg-white border border-outline-variant text-on-surface rounded-lg font-bold text-sm hover:bg-surface-container-low transition-all active:scale-[0.98] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Mobile Sticky Actions */}
        <div className="lg:hidden fixed bottom-20 left-0 w-full p-4 bg-surface/90 backdrop-blur-md border-t border-outline-variant flex gap-3 z-40">
          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="flex-1 h-11 bg-white border border-outline-variant text-on-surface rounded-lg font-bold text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-[2] h-11 bg-primary text-on-primary rounded-lg font-bold text-sm shadow-md"
          >
            {submitting ? 'Saving...' : 'Save Tool'}
          </button>
        </div>
      </form>
    </div>
  );
};
