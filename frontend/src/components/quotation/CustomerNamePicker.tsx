import React, { useState, useRef, useEffect } from 'react';
import { Customer } from '../../services/types';
import { api } from '../../services/api';
import { Plus, Save, X, ChevronDown, Check } from 'lucide-react';

interface CustomerNamePickerProps {
  label?: string;
  accent?: 'amber' | 'purple' | 'lime' | 'teal';
  customerList: Customer[];
  selectedCustomerId: string;
  customerName: string;
  addressLine1: string;
  addressLine2: string;
  contactPerson: string;
  phone: string;
  email?: string;
  gstin?: string;
  placeholder?: string;
  onSelectCustomer: (c: Customer) => void;
  onChangeName: (val: string) => void;
  onClearForNew: (prefillName: string) => void;
  onCustomerCreated: (c: Customer) => void;
  onNotify?: (msg: string) => void;
  idPrefix?: string;
}

const ACCENT_MAP = {
  amber: {
    addBtn: 'bg-amber-50 hover:bg-amber-500 text-amber-900 hover:text-slate-950 border-amber-300 hover:border-amber-500',
    saveBtn: 'bg-amber-500 hover:bg-amber-600 text-slate-950',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    inputFocus: 'focus:ring-amber-500',
    inputNew: 'border-amber-400 bg-amber-50/30',
    optActive: 'bg-amber-100 text-amber-950',
    optSelected: 'bg-amber-50/80',
    optHover: 'hover:bg-amber-50',
    check: 'text-amber-600',
    chevHover: 'hover:text-amber-700',
  },
  purple: {
    addBtn: 'bg-purple-50 hover:bg-purple-600 text-purple-900 hover:text-white border-purple-300 hover:border-purple-600',
    saveBtn: 'bg-purple-600 hover:bg-purple-700 text-white',
    badge: 'bg-purple-100 text-purple-900 border-purple-300',
    inputFocus: 'focus:ring-purple-500',
    inputNew: 'border-purple-400 bg-purple-50/30',
    optActive: 'bg-purple-100 text-purple-950',
    optSelected: 'bg-purple-50/80',
    optHover: 'hover:bg-purple-50',
    check: 'text-purple-600',
    chevHover: 'hover:text-purple-700',
  },
  lime: {
    addBtn: 'bg-lime-50 hover:bg-lime-600 text-lime-900 hover:text-white border-lime-300 hover:border-lime-600',
    saveBtn: 'bg-lime-600 hover:bg-lime-700 text-white',
    badge: 'bg-lime-100 text-lime-900 border-lime-300',
    inputFocus: 'focus:ring-lime-500',
    inputNew: 'border-lime-400 bg-lime-50/30',
    optActive: 'bg-lime-100 text-lime-950',
    optSelected: 'bg-lime-50/80',
    optHover: 'hover:bg-lime-50',
    check: 'text-lime-700',
    chevHover: 'hover:text-lime-700',
  },
  teal: {
    addBtn: 'bg-teal-50 hover:bg-teal-600 text-teal-800 hover:text-white border-teal-300 hover:border-teal-600',
    saveBtn: 'bg-teal-600 hover:bg-teal-700 text-white',
    badge: 'bg-teal-100 text-teal-800 border-teal-300',
    inputFocus: 'focus:ring-teal-500',
    inputNew: 'border-teal-400 bg-teal-50/30',
    optActive: 'bg-teal-100 text-teal-950',
    optSelected: 'bg-teal-50/80',
    optHover: 'hover:bg-teal-50',
    check: 'text-teal-600',
    chevHover: 'hover:text-teal-700',
  },
};

export const CustomerNamePicker: React.FC<CustomerNamePickerProps> = ({
  label = 'TO :',
  accent = 'amber',
  customerList,
  selectedCustomerId,
  customerName,
  addressLine1,
  addressLine2,
  contactPerson,
  phone,
  email,
  gstin,
  placeholder = 'Type to search customer (e.g. Google)...',
  onSelectCustomer,
  onChangeName,
  onClearForNew,
  onCustomerCreated,
  onNotify,
  idPrefix = 'cust-opt',
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [savingCustomer, setSavingCustomer] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const styles = ACCENT_MAP[accent];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = customerList.filter((c) => {
    const q = customerName.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.company_name || '').toLowerCase().includes(q) ||
      (c.contact_person || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.billing_address_line1 || '').toLowerCase().includes(q)
    );
  });

  const handleStartNew = (prefill = '') => {
    setIsAddingNew(true);
    setDropdownOpen(false);
    onClearForNew(prefill);
  };

  const handlePick = (c: Customer) => {
    onSelectCustomer(c);
    setDropdownOpen(false);
    setIsAddingNew(false);
  };

  const handleSaveNew = async () => {
    const trimmed = customerName.trim();
    if (!trimmed) {
      alert('Please enter a client / company name before saving.');
      return;
    }
    const existing = customerList.find(
      (c) => (c.company_name || '').toLowerCase().trim() === trimmed.toLowerCase()
    );
    if (existing) {
      handlePick(existing);
      onNotify?.(`Customer "${existing.company_name}" already exists and has been selected.`);
      return;
    }
    setSavingCustomer(true);
    try {
      const created = await api.customers.create({
        company_name: trimmed,
        billing_address_line1: addressLine1.trim() || '-',
        billing_address_line2: addressLine2.trim() || undefined,
        contact_person: contactPerson.trim() || undefined,
        phone: phone.trim() || '',
        email: (email || '').trim() || undefined,
        gstin: (gstin || '').trim() || undefined,
        billing_city: addressLine2.trim() || '',
        billing_state: 'Tamil Nadu',
        billing_state_code: '33',
        billing_pincode: '',
        is_active: true,
      });
      onCustomerCreated(created);
      setIsAddingNew(false);
      setDropdownOpen(false);
      onNotify?.(`New customer "${created.company_name}" saved and added to dropdown!`);
    } catch (err: any) {
      alert(err?.message || 'Failed to save new customer.');
    } finally {
      setSavingCustomer(false);
    }
  };

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase text-slate-900 tracking-wider">
            {label}
          </span>
          {isAddingNew && (
            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${styles.badge}`}>
              New Customer
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {isAddingNew ? (
            <>
              <button
                type="button"
                onClick={handleSaveNew}
                disabled={savingCustomer}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-black rounded-lg shadow-2xs transition-colors cursor-pointer disabled:opacity-60 ${styles.saveBtn}`}
                title="Save new customer to database"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingCustomer ? 'Saving...' : 'Save Customer'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setDropdownOpen(false);
                }}
                className="inline-flex items-center justify-center p-1 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                title="Cancel adding new customer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleStartNew('')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-black rounded-lg border transition-colors cursor-pointer ${styles.addBtn}`}
              title="Add new customer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Customer</span>
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <div className="relative flex items-center">
          <input
            type="text"
            value={customerName}
            onFocus={() => {
              if (!isAddingNew) {
                setDropdownOpen(true);
                setHighlightedIdx(0);
              }
            }}
            onChange={(e) => {
              onChangeName(e.target.value);
              if (!isAddingNew) {
                setDropdownOpen(true);
                setHighlightedIdx(0);
              }
            }}
            onKeyDown={(e) => {
              if (isAddingNew) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (!dropdownOpen) {
                  setDropdownOpen(true);
                  setHighlightedIdx(0);
                } else if (filtered.length > 0) {
                  setHighlightedIdx((prev) => {
                    const next = (prev + 1) % filtered.length;
                    document.getElementById(`${idPrefix}-${next}`)?.scrollIntoView({ block: 'nearest' });
                    return next;
                  });
                }
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (dropdownOpen && filtered.length > 0) {
                  setHighlightedIdx((prev) => {
                    const next = (prev - 1 + filtered.length) % filtered.length;
                    document.getElementById(`${idPrefix}-${next}`)?.scrollIntoView({ block: 'nearest' });
                    return next;
                  });
                }
              } else if (e.key === 'Enter' && dropdownOpen) {
                e.preventDefault();
                if (filtered.length > 0) {
                  const target = filtered[Math.min(highlightedIdx, filtered.length - 1)];
                  if (target) handlePick(target);
                } else if (customerName.trim()) {
                  handleStartNew(customerName);
                }
              } else if (e.key === 'Escape' && dropdownOpen) {
                e.preventDefault();
                setDropdownOpen(false);
              }
            }}
            placeholder={isAddingNew ? 'Enter New Client / Company Name' : placeholder}
            className={`w-full text-sm font-black text-slate-900 border rounded-xl p-2.5 pr-9 focus:ring-1 uppercase tracking-wide ${styles.inputFocus} ${
              isAddingNew ? styles.inputNew : 'border-slate-300 bg-slate-50/50'
            }`}
          />
          {!isAddingNew && (
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className={`absolute right-2.5 text-slate-500 p-1 rounded cursor-pointer ${styles.chevHover}`}
              title="Show customers dropdown"
              tabIndex={-1}
            >
              <ChevronDown className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        {!isAddingNew && dropdownOpen && (
          <div className="absolute z-40 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-xl shadow-xl divide-y divide-slate-100">
            {filtered.length > 0 ? (
              filtered.map((c, idx) => {
                const isSelected = c.id === selectedCustomerId;
                const isHighlighted = idx === highlightedIdx;
                return (
                  <button
                    id={`${idPrefix}-${idx}`}
                    key={c.id}
                    type="button"
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => handlePick(c)}
                    className={`w-full text-left px-3 py-2 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isHighlighted
                        ? styles.optActive
                        : isSelected
                          ? styles.optSelected
                          : styles.optHover
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black text-slate-900 uppercase truncate">
                        {c.company_name}
                      </div>
                      {(c.billing_address_line1 && c.billing_address_line1 !== '-') || c.phone ? (
                        <div className="text-[10px] text-slate-500 truncate">
                          {[
                            c.billing_address_line1 && c.billing_address_line1 !== '-' ? c.billing_address_line1 : '',
                            c.phone || '',
                          ].filter(Boolean).join(' • ')}
                        </div>
                      ) : null}
                    </div>
                    {isSelected && <Check className={`w-3.5 h-3.5 shrink-0 ${styles.check}`} />}
                  </button>
                );
              })
            ) : (
              <div className="p-3 text-center space-y-2">
                <div className="text-[11px] font-bold text-slate-500">
                  No customer matching &quot;{customerName}&quot;
                </div>
                <button
                  type="button"
                  onClick={() => handleStartNew(customerName)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-black rounded-lg cursor-pointer ${styles.saveBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add &quot;{customerName.trim() || 'New'}&quot; as New Customer</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

