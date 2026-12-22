import React, { useState, useEffect } from 'react';
import { Service, User } from '../services/types';
import { api } from '../services/api';
import { uploadImageToSupabase } from '../services/supabase';
import { DEFAULT_CLEANTECH_PRODUCTS, ALL_DEFAULT_PRODUCTS, getHiddenProductCodes, hideProductCode, unhideProductCode } from '../data/defaultProducts';
import {
  Package, Plus, Search, Edit2, X, Upload, Image as ImageIcon,
  ArrowLeft, CheckCircle2, RefreshCw, Trash2, Layers
} from 'lucide-react';

interface CleantechProductsDirectoryProps {
  currentUser: User | null;
  onNavigate: (page: string, params?: any) => void;
}

const CATEGORIES = [
  { id: 'spare_parts', label: 'Spare Parts' },
  { id: 'equipment_sales', label: 'Equipment Sales' },
  { id: 'repair_service', label: 'Repairs & Overhaul' },
  { id: 'cleaning', label: 'Cleaning Services' },
  { id: 'rental', label: 'Equipment Rental' },
  { id: 'amc', label: 'AMC Contracts' },
];

export const CleantechProductsDirectory: React.FC<CleantechProductsDirectoryProps> = ({
  onNavigate,
}) => {
  const [products, setProducts] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'cleantech'>('all');
  const [imageFilter, setImageFilter] = useState<'all' | 'with_image' | 'without_image'>('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Service | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [serviceCode, setServiceCode] = useState('');
  const [companyCode, setCompanyCode] = useState('cleantech');
  const [category, setCategory] = useState('spare_parts');
  const [quotationType, setQuotationType] = useState('item_based');
  const [defaultUom, setDefaultUom] = useState('NOS');
  const [standardRate, setStandardRate] = useState<number>(0);
  const [defaultTaxRate, setDefaultTaxRate] = useState<number>(18);
  const [hsnSacCode, setHsnSacCode] = useState('8479');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProducts();
  }, [scopeFilter]);

  const loadProducts = async () => {
    setLoading(true);
    setLoadError(null);

    const defaults = scopeFilter === 'cleantech'
      ? (DEFAULT_CLEANTECH_PRODUCTS as Service[])
      : ALL_DEFAULT_PRODUCTS;
    const hiddenCodes = getHiddenProductCodes();

    const mergedMap = new Map<string, Service>();
    defaults.forEach((p) => {
      if (p.service_code && !hiddenCodes.has(p.service_code.toUpperCase())) {
        mergedMap.set(p.service_code.toUpperCase(), p);
      }
    });

    try {
      const data = await api.services.list(
        scopeFilter === 'cleantech' ? { company_code: 'cleantech' } : {}
      );
      if (Array.isArray(data)) {
        data.forEach((s) => {
          if (s.service_code) mergedMap.set(s.service_code.toUpperCase(), s);
        });
      }
      setProducts(Array.from(mergedMap.values()));
    } catch (err: any) {
      console.error('Failed to load products directory from API:', err);
      setLoadError(err?.message || 'Could not load database products; showing default catalogue products.');
      setProducts(Array.from(mergedMap.values()));
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setServiceName('');
    setServiceCode(`CTS-PROD-${Math.floor(1000 + Math.random() * 9000)}`);
    setCompanyCode('cleantech');
    setCategory('spare_parts');
    setQuotationType('item_based');
    setDefaultUom('NOS');
    setStandardRate(0);
    setDefaultTaxRate(18);
    setHsnSacCode('8479');
    setDescription('');
    setImageUrl('');
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (p: Service) => {
    setEditingProduct(p);
    setServiceName(p.service_name || '');
    setServiceCode(p.service_code || '');
    setCompanyCode(p.company_code || 'cleantech');
    setCategory(p.category || 'spare_parts');
    setQuotationType(p.quotation_type || 'item_based');
    setDefaultUom(p.default_uom || 'NOS');
    setStandardRate(Number(p.standard_rate || 0));
    setDefaultTaxRate(Number(p.default_tax_rate ?? 18));
    setHsnSacCode(p.hsn_sac_code || '8479');
    setDescription(p.description || '');
    setImageUrl(p.image_url || '');
    setError('');
    setModalOpen(true);
  };

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    setError('');
    try {
      const publicUrl = await uploadImageToSupabase(file, 'cleantech');
      setImageUrl(publicUrl);
    } catch (err: any) {
      setError(err.message || 'Failed to upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = serviceName.trim();
    const trimmedCode = serviceCode.trim().toUpperCase();
    if (!trimmedName) {
      setError('Product name is required.');
      return;
    }
    if (!trimmedCode) {
      setError('Product code is required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload: Partial<Service> = {
        service_name: trimmedName.toUpperCase(),
        service_code: trimmedCode,
        company_code: companyCode,
        category: category as any,
        quotation_type: quotationType as any,
        default_uom: defaultUom.trim().toUpperCase() || 'NOS',
        standard_rate: Number(standardRate || 0),
        default_tax_rate: Number(defaultTaxRate ?? 18),
        hsn_sac_code: hsnSacCode.trim() || undefined,
        description: description.trim() || undefined,
        image_url: imageUrl.trim() || undefined,
        is_active: true,
      };

      const isSeedItem = editingProduct && typeof editingProduct.id === 'string' && editingProduct.id.endsWith('-seed');
      if (editingProduct && !isSeedItem) {
        await api.services.update(editingProduct.id, payload);
        showToast(`Updated "${payload.service_name}" in Products Directory.`);
      } else {
        await api.services.create(payload);
        if (payload.service_code) unhideProductCode(payload.service_code);
        showToast(`Saved "${payload.service_name}" to Products Directory.`);
      }
      setModalOpen(false);
      loadProducts();
    } catch (err: any) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (p: Service) => {
    if (!window.confirm(`Are you sure you want to delete product "${p.service_name}"?`)) {
      return;
    }
    setDeletingId(p.id);
    setLoadError(null);
    try {
      const isSeedItem = typeof p.id === 'string' && p.id.endsWith('-seed');
      if (!isSeedItem) {
        await api.services.delete(p.id);
      }
      if (p.service_code) {
        hideProductCode(p.service_code);
      }
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
      showToast(`Deleted "${p.service_name}" from Products Directory.`);
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to delete product.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = products.filter((p) => {
    const hasImg = Boolean(p.image_url && p.image_url.trim().length > 0);
    if (imageFilter === 'with_image' && !hasImg) return false;
    if (imageFilter === 'without_image' && hasImg) return false;

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return (
        (p.service_name || '').toLowerCase().includes(q) ||
        (p.service_code || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const withImageCount = products.filter((p) => p.image_url && p.image_url.trim()).length;
  const withoutImageCount = products.length - withImageCount;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('cleantech_generator')}
            className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Cleantech Quotation Generator</span>
          </button>
          <span className="text-[10px] font-extrabold uppercase text-teal-600 tracking-wider">
            Cleantech Services Master Catalogue
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Package className="w-6 h-6 text-teal-600" />
            <span>Products Directory</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            All products (with or without images) appear here. Typing in Cleantech quotation rows pulls live from this directory.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadProducts}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-black text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
        </div>
      )}

      {loadError && (
        <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl text-xs font-bold flex items-center justify-between shadow-xs">
          <span>{loadError}</span>
          <button onClick={() => setLoadError(null)} className="text-amber-600 hover:text-amber-900 font-bold">×</button>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Scope & Image Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setScopeFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  scopeFilter === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Products ({scopeFilter === 'all' ? products.length : 'All'})
              </button>
              <button
                type="button"
                onClick={() => setScopeFilter('cleantech')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  scopeFilter === 'cleantech' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cleantech Only
              </button>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setImageFilter('all')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  imageFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({products.length})
              </button>
              <button
                type="button"
                onClick={() => setImageFilter('with_image')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  imageFilter === 'with_image' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                With Image ({withImageCount})
              </button>
              <button
                type="button"
                onClick={() => setImageFilter('without_image')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  imageFilter === 'without_image' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Without Image ({withoutImageCount})
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, code, specs..."
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 focus:ring-1 focus:ring-teal-500 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">
            Loading products directory...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Layers className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-600">No products found</p>
            <p className="text-xs text-slate-400">Try changing your search/filter or click &quot;Add New Product&quot;.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-black">
                  <th className="py-3 px-4 text-center w-24">Image</th>
                  <th className="py-3 px-4 text-left">Product / Service Name</th>
                  <th className="py-3 px-3 text-left">Code</th>
                  <th className="py-3 px-3 text-left">Division</th>
                  <th className="py-3 px-3 text-center">UOM</th>
                  <th className="py-3 px-3 text-right">Rate (₹)</th>
                  <th className="py-3 px-4 text-center w-44">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProducts.map((p) => {
                  const hasImg = Boolean(p.image_url && p.image_url.trim().length > 0);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 text-center">
                        {hasImg ? (
                          <div className="w-14 h-14 mx-auto bg-white border border-slate-200 rounded-xl p-1 flex items-center justify-center overflow-hidden shadow-2xs">
                            <img
                              src={p.image_url}
                              alt={p.service_name}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          </div>
                        ) : (
                          <div className="w-14 h-14 mx-auto bg-slate-100 border border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400">
                            <ImageIcon className="w-4 h-4" />
                            <span className="text-[9px] font-bold mt-0.5">No Image</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-black text-slate-900 uppercase">{p.service_name}</div>
                        {p.description && (
                          <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 max-w-md whitespace-pre-line">
                            {p.description}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-700">{p.service_code}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                          {p.company_code || 'cleantech'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-700">{p.default_uom || 'NOS'}</td>
                      <td className="py-3 px-3 text-right font-black text-slate-900">
                        ₹ {Number(p.standard_rate || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="px-3 py-1.5 bg-teal-50 hover:bg-teal-600 text-teal-800 hover:text-white border border-teal-300 hover:border-teal-600 font-black text-[11px] rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            disabled={deletingId === p.id}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300 hover:border-rose-600 font-black text-[11px] rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-60"
                            title={`Delete ${p.service_name}`}
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{deletingId === p.id ? 'Deleting...' : 'Delete'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-teal-600" />
                <span>{editingProduct ? 'Edit Product' : 'Add New Product to Directory'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-5 space-y-4 text-xs">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl font-bold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Product / Machine / Part Name *
                  </label>
                  <input
                    type="text"
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value.toUpperCase())}
                    placeholder="e.g. VACUUM CLEANER 30LTRS"
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-black uppercase focus:ring-1 focus:ring-teal-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Product Code *
                  </label>
                  <input
                    type="text"
                    value={serviceCode}
                    onChange={(e) => setServiceCode(e.target.value.toUpperCase())}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono font-bold uppercase"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold bg-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Rate (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={standardRate}
                    onChange={(e) => setStandardRate(parseFloat(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-black text-right"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">UOM</label>
                    <input
                      type="text"
                      value={defaultUom}
                      onChange={(e) => setDefaultUom(e.target.value.toUpperCase())}
                      className="w-full border border-slate-300 rounded-xl p-2.5 font-bold uppercase text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">GST %</label>
                    <input
                      type="number"
                      min="0"
                      max="28"
                      value={defaultTaxRate}
                      onChange={(e) => setDefaultTaxRate(parseFloat(e.target.value) || 0)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-center"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Description / Technical Specifications
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Specifications, power rating, features..."
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>

                {/* Optional Image Upload / URL */}
                <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                  <label className="block text-[10px] font-black uppercase text-slate-700">
                    Product Image (Optional)
                  </label>
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    {imageUrl ? (
                      <div className="w-20 h-20 bg-white border border-slate-300 rounded-xl p-1 flex items-center justify-center shrink-0">
                        <img src={imageUrl} alt="Preview" className="w-full h-full object-contain" />
                      </div>
                    ) : (
                      <div className="w-20 h-20 bg-white border border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon className="w-5 h-5" />
                        <span className="text-[9px] font-bold">No Image</span>
                      </div>
                    )}
                    <div className="flex-1 w-full space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingImage}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageUpload(file);
                            }}
                          />
                        </label>
                        {imageUrl && (
                          <button
                            type="button"
                            onClick={() => setImageUrl('')}
                            className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove Image</span>
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="Or paste image URL (leave blank for no image)"
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-black rounded-xl shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CleantechProductsDirectory;

