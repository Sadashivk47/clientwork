import React, { useState, useEffect } from 'react';
import { Tool } from '../types';
import { fetchToolsApi, checkoutToolApi } from '../lib/api';
import { sanitizeInput } from '../lib/sanitize';
import { FormField } from '../components/shared/FormField';

interface CheckoutModalProps {
  initialToolId?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ initialToolId, onClose, onSuccess }) => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [selectedToolId, setSelectedToolId] = useState<string>(initialToolId || '');
  const [borrowerName, setBorrowerName] = useState<string>('');
  const [borrowerContact, setBorrowerContact] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState<string>('');
  const [disclaimer, setDisclaimer] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadToolsList() {
      try {
        const data = await fetchToolsApi();
        setTools(data);
        if (!selectedToolId && data.length > 0) {
          setSelectedToolId(data[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadToolsList();
  }, [selectedToolId]);

  const selectedTool = tools.find((t) => t.id === selectedToolId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanBorrower = sanitizeInput(borrowerName);
    const cleanContact = sanitizeInput(borrowerContact);
    const cleanNotes = sanitizeInput(notes);

    if (!cleanBorrower) {
      setError('Borrower Name is required.');
      return;
    }

    if (!disclaimer) {
      setError('Please acknowledge responsibility disclaimer.');
      return;
    }

    if (!selectedTool) {
      setError('Please select a valid tool.');
      return;
    }

    if (selectedTool.quantityAvailable <= 0) {
      setError('409 Conflict: Tool has zero available quantity.');
      return;
    }

    setLoading(true);
    try {
      await checkoutToolApi({
        toolId: selectedToolId,
        borrowerName: cleanBorrower,
        borrowerContact: cleanContact,
        dueDate,
        notes: cleanNotes,
      });

      alert(`Tool "${selectedTool.name}" checked out successfully to ${cleanBorrower}!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-surface w-full max-w-lg rounded-xl shadow-2xl border border-outline-variant overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-5 border-b border-surface-variant flex justify-between items-center bg-surface-container-low">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[24px]">shopping_cart_checkout</span>
            <h3 className="text-lg font-bold text-on-surface">Equipment Checkout Flow</h3>
          </div>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:bg-surface-container-high rounded-full p-1 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-error-container text-on-error-container rounded-lg text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{error}</span>
            </div>
          )}

          {/* Select Tool */}
          <FormField label="Select Equipment" required>
            <select
              value={selectedToolId}
              onChange={(e) => setSelectedToolId(e.target.value)}
              className="w-full h-11 px-3.5 border border-outline-variant rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary outline-none cursor-pointer"
            >
              {tools.map((t) => (
                <option key={t.id} value={t.id} disabled={t.quantityAvailable <= 0}>
                  {t.name} ({t.quantityAvailable > 0 ? `${t.quantityAvailable} available` : 'Out of Stock'})
                </option>
              ))}
            </select>
          </FormField>

          {/* Borrower Name */}
          <FormField label="Borrower / Worker Name" required>
            <input
              type="text"
              value={borrowerName}
              onChange={(e) => setBorrowerName(e.target.value)}
              placeholder="e.g. David Chen"
              className="w-full h-11 px-3.5 border border-outline-variant rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary outline-none"
              required
            />
          </FormField>

          {/* Borrower Contact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Contact Email / Phone">
              <input
                type="text"
                value={borrowerContact}
                onChange={(e) => setBorrowerContact(e.target.value)}
                placeholder="d.chen@site-a.com"
                className="w-full h-11 px-3.5 border border-outline-variant rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary outline-none"
              />
            </FormField>

            <FormField label="Return Due Date" required>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-11 px-3.5 border border-outline-variant rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                required
              />
            </FormField>
          </div>

          {/* Additional Checkout Notes */}
          <FormField label="Notes / Work Site Location">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Sector 4 Foundation Pour"
              className="w-full h-11 px-3.5 border border-outline-variant rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary outline-none"
            />
          </FormField>

          {/* Disclaimer Checkbox */}
          <label className="flex items-start gap-2.5 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={disclaimer}
              onChange={(e) => setDisclaimer(e.target.checked)}
              className="mt-0.5 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
            />
            <span className="text-xs text-on-surface-variant font-medium leading-tight">
              I confirm the equipment will be inspected before dispatch and returned by the due date in functional condition.
            </span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-lg border border-outline-variant font-bold text-xs hover:bg-surface-container-low text-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 h-11 rounded-lg bg-primary text-on-primary font-bold text-xs shadow-md hover:bg-primary-container cursor-pointer flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                  <span>Processing Checkout...</span>
                </>
              ) : (
                <>
                  <span>Complete Checkout</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
