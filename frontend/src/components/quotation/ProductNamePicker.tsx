import React, { useState, useRef, useEffect } from 'react';
import { Service } from '../../services/types';
import { api } from '../../services/api';
import { uploadImageToSupabase } from '../../services/supabase';
import { Plus, ChevronDown, X, Upload, Image as ImageIcon } from 'lucide-react';

interface ProductNamePickerProps {
  rowId: string;
  companyCode: string;
  accent?: 'amber' | 'purple' | 'lime' | 'teal';
  value: string;
  description?: string;
  uom?: string;
  rate?: number;
  imageUrl?: string;
  availableProducts: Service[];
  placeholder?: string;
  onChangeValue: (val: string) => void;
  onSelectProduct: (prod: Service) => void;
  onProductCreated: (prod: Service) => void;
  onNotify?: (msg: string) => void;
}

const ACCENT_MAP = {
  amber: {
    plusBtn: 'bg-amber-50 hover:bg-amber-500 text-amber-900 hover:text-slate-950 border-amber-300 hover:border-amber-500',
    saveBtn: 'bg-amber-500 hover:bg-amber-600 text-slate-950',
    focus: 'focus:ring-amber-500',
    optActive: 'bg-amber-100',
    optHover: 'hover:bg-amber-50',
    chevHover: 'hover:text-amber-700',
    icon: 'text-amber-600',
  },
  purple: {
    plusBtn: 'bg-purple-50 hover:bg-purple-600 text-purple-900 hover:text-white border-purple-300 hover:border-purple-600',
    saveBtn: 'bg-purple-600 hover:bg-purple-700 text-white',
    focus: 'focus:ring-purple-500',
    optActive: 'bg-purple-100',
    optHover: 'hover:bg-purple-50',
    chevHover: 'hover:text-purple-700',
    icon: 'text-purple-600',
  },
  lime: {
    plusBtn: 'bg-lime-50 hover:bg-lime-600 text-lime-900 hover:text-white border-lime-300 hover:border-lime-600',
    saveBtn: 'bg-lime-600 hover:bg-lime-700 text-white',
    focus: 'focus:ring-lime-500',
    optActive: 'bg-lime-100',
    optHover: 'hover:bg-lime-50',
    chevHover: 'hover:text-lime-700',
    icon: 'text-lime-700',
  },
  teal: {
    plusBtn: 'bg-teal-50 hover:bg-teal-600 text-teal-800 hover:text-white border-teal-300 hover:border-teal-600',
    saveBtn: 'bg-teal-600 hover:bg-teal-700 text-white',
    focus: 'focus:ring-teal-500',
    optActive: 'bg-teal-100',
    optHover: 'hover:bg-teal-50',
    chevHover: 'hover:text-teal-700',
    icon: 'text-teal-600',
  },
};

export const ProductNamePicker: React.FC<ProductNamePickerProps> = ({
  rowId,
  companyCode,
  accent = 'amber',
  value,
  description = '',
  uom = 'NOS',
  rate = 0,
  imageUrl = '',
  availableProducts,
  placeholder = 'Type to search product from directory...',
  onChangeValue,
  onSelectProduct,
  onProductCreated,
  onNotify,
}) => {
  const [open, setOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [npName, setNpName] = useState('');
  const [npCode, setNpCode] = useState('');
  const [npCategory, setNpCategory] = useState('equipment_sales');
  const [npUom, setNpUom] = useState('NOS');
  const [npRate, setNpRate] = useState<number>(0);
  const [npDesc, setNpDesc] = useState('');
  const [npImageUrl, setNpImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const styles = ACCENT_MAP[accent];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const rowQ = (value || '').trim().toLowerCase();
  const matches = availableProducts.filter((p) => {
    if (!rowQ) return true;
    return (
      (p.service_name || '').toLowerCase().includes(rowQ) ||
      (p.service_code || '').toLowerCase().includes(rowQ) ||
      (p.description || '').toLowerCase().includes(rowQ)
    );
  });

  const openModal = () => {
    const prefix = companyCode === 'kleanmaxpro' ? 'KMP' : companyCode === 'uniquepainters' ? 'UNP' : companyCode === 'kleanmax' ? 'KM' : 'CTS';
    setNpName((value || '').trim());
    setNpCode(`${prefix}-PROD-${Math.floor(1000 + Math.random() * 9000)}`);
    setNpCategory(companyCode === 'kleanmaxpro' ? 'rental' : companyCode === 'uniquepainters' ? 'painting' : 'spare_parts');
    setNpUom(uom || 'NOS');
    setNpRate(Number(rate || 0));
    setNpDesc(description || '');
    setNpImageUrl(imageUrl || '');
    setError('');
    setOpen(false);
    setModalOpen(true);
  };

  const handleSaveNewProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = npName.trim().toUpperCase();
    const trimmedCode = npCode.trim().toUpperCase();
    if (!trimmedName || !trimmedCode) {
      setError('Product name and code are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const created = await api.services.create({
        service_name: trimmedName,
        service_code: trimmedCode,
        company_code: companyCode,
        category: npCategory as any,
        quotation_type: companyCode === 'kleanmaxpro' ? 'rental' : 'item_based',
        default_uom: npUom.trim().toUpperCase() || 'NOS',
        standard_rate: Number(npRate || 0),
        default_tax_rate: 18,
        description: npDesc.trim() || undefined,
        image_url: npImageUrl.trim() || undefined,
        is_active: true,
      });
      onProductCreated(created);
      onSelectProduct(created);
      setModalOpen(false);
      onNotify?.(`Saved "${created.service_name}" to Products Directory!`);
    } catch (err: any) {
      setError(err?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1 flex items-center">
          <input
            type="text"
            value={value}
            onFocus={() => {
              setOpen(true);
              setHighlightedIdx(0);
            }}
            onChange={(e) => {
              onChangeValue(e.target.value.toUpperCase());
              setOpen(true);
              setHighlightedIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (!open) {
                  setOpen(true);
                  setHighlightedIdx(0);
                } else if (matches.length > 0) {
                  setHighlightedIdx((prev) => {
                    const next = (prev + 1) % matches.length;
                    document.getElementById(`prod-opt-${rowId}-${next}`)?.scrollIntoView({ block: 'nearest' });
                    return next;
                  });
                }
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (open && matches.length > 0) {
                  setHighlightedIdx((prev) => {
                    const next = (prev - 1 + matches.length) % matches.length;
                    document.getElementById(`prod-opt-${rowId}-${next}`)?.scrollIntoView({ block: 'nearest' });
                    return next;
                  });
                }
              } else if (e.key === 'Enter' && open) {
                e.preventDefault();
                if (matches.length > 0) {
                  const target = matches[Math.min(highlightedIdx, matches.length - 1)];
                  if (target) {
                    onSelectProduct(target);
                    setOpen(false);
                  }
                } else if (value.trim()) {
                  openModal();
                }
              } else if (e.key === 'Escape' && open) {
                e.preventDefault();
                setOpen(false);
              }
            }}
            placeholder={placeholder}
            className={`w-full font-black text-xs md:text-sm text-slate-900 border border-slate-300 rounded-xl p-2 pr-8 focus:ring-1 uppercase tracking-wide bg-slate-50/40 ${styles.focus}`}
          />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className={`absolute right-2 text-slate-500 p-0.5 rounded cursor-pointer ${styles.chevHover}`}
            title="Show Products Directory dropdown"
            tabIndex={-1}
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
        <button
          type="button"
          onClick={openModal}
          className={`p-2 border rounded-xl transition-colors shrink-0 cursor-pointer ${styles.plusBtn}`}
          title="Add / Save new product to Products Directory"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-1 z-40 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-xl shadow-xl divide-y divide-slate-100">
          {matches.length > 0 ? (
            matches.map((p, idx) => (
              <button
                id={`prod-opt-${rowId}-${idx}`}
                key={p.id || p.service_code}
                type="button"
                onMouseEnter={() => setHighlightedIdx(idx)}
                onClick={() => {
                  onSelectProduct(p);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  idx === highlightedIdx ? styles.optActive : styles.optHover
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.service_name}
                      className="w-8 h-8 object-contain rounded border border-slate-200 bg-white shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                      <ImageIcon className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-slate-900 uppercase truncate">
                      {p.service_name}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono truncate">
                      {p.service_code} • ₹{Number(p.standard_rate || 0).toLocaleString('en-IN')} / {p.default_uom || 'NOS'}
                    </div>
                  </div>
                </div>
              </button>
            ))
          ) : (
            <div className="p-3 text-center space-y-2">
              <div className="text-[11px] font-bold text-slate-500">
                No product matching &quot;{value}&quot; in directory
              </div>
              <button
                type="button"
                onClick={openModal}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-black rounded-lg cursor-pointer ${styles.saveBtn}`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save &quot;{value.trim() || 'New'}&quot; to Directory</span>
              </button>
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Plus className={`w-4 h-4 ${styles.icon}`} />
                <span>Add New Product to Directory</span>
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveNewProduct} className="p-4 space-y-3 text-xs">
              {error && (
                <div className="p-2.5 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl font-bold">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                  Product / Machine / Part Name *
                </label>
                <input
                  type="text"
                  value={npName}
                  onChange={(e) => setNpName(e.target.value.toUpperCase())}
                  className="w-full border border-slate-300 rounded-xl p-2 font-black uppercase"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">Code *</label>
                  <input
                    type="text"
                    value={npCode}
                    onChange={(e) => setNpCode(e.target.value.toUpperCase())}
                    className="w-full border border-slate-300 rounded-xl p-2 font-mono font-bold uppercase"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">Category</label>
                  <select
                    value={npCategory}
                    onChange={(e) => setNpCategory(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 font-bold bg-white"
                  >
                    <option value="rental">Equipment Rental</option>
                    <option value="equipment_sales">Equipment Sales</option>
                    <option value="spare_parts">Spare Parts</option>
                    <option value="repair_service">Repairs & Overhaul</option>
                    <option value="cleaning">Cleaning Services</option>
                    <option value="painting">Painting & Epoxy</option>
                    <option value="amc">AMC Contracts</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">UOM</label>
                  <input
                    type="text"
                    value={npUom}
                    onChange={(e) => setNpUom(e.target.value.toUpperCase())}
                    className="w-full border border-slate-300 rounded-xl p-2 font-bold uppercase text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">Rate (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={npRate}
                    onChange={(e) => setNpRate(parseFloat(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded-xl p-2 font-black text-right"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                  Description / Specifications
                </label>
                <textarea
                  rows={3}
                  value={npDesc}
                  onChange={(e) => setNpDesc(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2"
                />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-2">
                <label className="block text-[10px] font-black uppercase text-slate-600">
                  Image (Optional)
                </label>
                <div className="flex items-center gap-2">
                  <label className={`px-2.5 py-1.5 font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer ${styles.saveBtn}`}>
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        try {
                          const url = await uploadImageToSupabase(file, companyCode);
                          setNpImageUrl(url);
                        } catch (err: any) {
                          setError(err?.message || 'Image upload failed');
                        } finally {
                          setUploading(false);
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={npImageUrl}
                    onChange={(e) => setNpImageUrl(e.target.value)}
                    placeholder="Or paste image URL"
                    className="flex-1 border border-slate-300 rounded-lg px-2 py-1.5 bg-white text-[11px]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className={`px-4 py-1.5 font-black rounded-xl cursor-pointer disabled:opacity-60 ${styles.saveBtn}`}
                >
                  {saving ? 'Saving...' : 'Save to Directory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

