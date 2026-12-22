import React, { useState, useEffect } from 'react';
import { User } from '../services/types';
import { api } from '../services/api';
import { ALL_COMPANIES } from '../utils/access';
import {
  Users, Plus, Edit2, Trash2, X, CheckCircle2, RefreshCw,
  ArrowLeft, Eye, EyeOff, ShieldCheck, Building2
} from 'lucide-react';

interface UsersManagementProps {
  currentUser: User | null;
  onNavigate: (page: string, params?: any) => void;
}

const getUsernameFromEmail = (email: string) => {
  if (!email) return '';
  return email.includes('@') ? email.split('@')[0] : email;
};

const parseCompanyCodes = (raw?: string): string[] => {
  const val = (raw || '').toLowerCase().trim();
  if (!val || val === 'all') return ALL_COMPANIES.map((c) => c.code);
  return val
    .split(',')
    .map((p) => p.trim())
    .filter((p) => ALL_COMPANIES.some((c) => c.code === p));
};

export const UsersManagement: React.FC<UsersManagementProps> = ({
  currentUser,
  onNavigate,
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'admin' | 'manager' | 'staff'>('staff');
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>(['kleanmaxpro']);
  const [phone, setPhone] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.auth.users.list();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setUsername('');
    setFullName('');
    setPassword('');
    setShowPassword(false);
    setRole('staff');
    setSelectedCompanies(['kleanmaxpro']);
    setPhone('');
    setIsActive(true);
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (u: User) => {
    setEditingUser(u);
    setUsername(getUsernameFromEmail(u.email));
    setFullName(u.full_name || '');
    setPassword('');
    setShowPassword(false);
    setRole((u.role === 'super_admin' ? 'admin' : u.role) as 'admin' | 'manager' | 'staff');
    setSelectedCompanies(parseCompanyCodes(u.company_code));
    setPhone(u.phone || '');
    setIsActive(u.is_active);
    setModalError('');
    setModalOpen(true);
  };

  const toggleCompany = (code: string) => {
    setSelectedCompanies((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const selectAllCompanies = () => {
    setSelectedCompanies(ALL_COMPANIES.map((c) => c.code));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser && !username.trim()) {
      setModalError('Username is required.');
      return;
    }
    if (!editingUser && (!password.trim() || password.trim().length < 3)) {
      setModalError('Password must be at least 3 characters.');
      return;
    }
    if (selectedCompanies.length === 0) {
      setModalError('Please assign at least one company.');
      return;
    }

    const companyCodeValue =
      selectedCompanies.length === ALL_COMPANIES.length
        ? 'all'
        : selectedCompanies.join(',');

    setSaving(true);
    setModalError('');
    try {
      if (editingUser) {
        await api.auth.users.update(editingUser.id, {
          full_name: fullName.trim() || editingUser.full_name,
          password: password.trim() || undefined,
          role,
          company_code: companyCodeValue,
          phone: phone.trim() || undefined,
          is_active: isActive,
        });
        showToast(`Updated user "${fullName.trim() || getUsernameFromEmail(editingUser.email)}".`);
      } else {
        await api.auth.users.create({
          username: username.trim().toLowerCase(),
          full_name: fullName.trim() || username.trim(),
          password: password.trim(),
          role,
          company_code: companyCodeValue,
          phone: phone.trim() || undefined,
          is_active: isActive,
        });
        showToast(`Created user "${username.trim().toLowerCase()}".`);
      }
      setModalOpen(false);
      loadUsers();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to save user.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u: User) => {
    const label = getUsernameFromEmail(u.email);
    if (!window.confirm(`Delete user "${u.full_name}" (${label})?`)) return;
    setDeletingId(u.id);
    setError(null);
    try {
      await api.auth.users.delete(u.id);
      setUsers((prev) => prev.filter((item) => item.id !== u.id));
      showToast(`Deleted user "${label}".`);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete user.');
    } finally {
      setDeletingId(null);
    }
  };

  const isPrimaryAdmin = (u: User) =>
    u.id === '11111111-1111-1111-1111-111111111111' ||
    u.email === 'admin@kleanmaxpro.com' ||
    u.email === 'superadmin@kleanmaxpro.com';

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin Console</span>
          </button>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            <span>Users</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Add, edit, delete user accounts, update passwords, and assign access to 1, 2, 3, or all 4 companies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadUsers}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl text-xs font-bold">
          {error}
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-xs font-bold text-slate-500">
            No users found. Click &quot;Add User&quot; to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-black">
                  <th className="py-3 px-4 text-left">Username</th>
                  <th className="py-3 px-4 text-left">Name</th>
                  <th className="py-3 px-3 text-center">Role</th>
                  <th className="py-3 px-4 text-left">Assigned Companies</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4 text-center w-44">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((u) => {
                  const codes = parseCompanyCodes(u.company_code);
                  const allFour = codes.length === ALL_COMPANIES.length;
                  const protectedAccount = isPrimaryAdmin(u) || u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {getUsernameFromEmail(u.email)}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800">{u.full_name}</td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          u.role === 'admin' || u.role === 'super_admin'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : u.role === 'manager'
                              ? 'bg-indigo-100 text-indigo-900 border border-indigo-300'
                              : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {allFour ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-300">
                            <Building2 className="w-3 h-3" />
                            <span>All 4 Companies</span>
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {codes.map((code) => {
                              const comp = ALL_COMPANIES.find((c) => c.code === code);
                              return (
                                <span
                                  key={code}
                                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200"
                                >
                                  {comp?.name || code}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          u.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {u.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-800 hover:text-white border border-indigo-300 hover:border-indigo-600 font-black text-[11px] rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          {!protectedAccount && (
                            <button
                              type="button"
                              onClick={() => handleDelete(u)}
                              disabled={deletingId === u.id}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300 hover:border-rose-600 font-black text-[11px] rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-60"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>{deletingId === u.id ? '...' : 'Delete'}</span>
                            </button>
                          )}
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

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <span>{editingUser ? 'Edit User' : 'Add New User'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              {modalError && (
                <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl font-bold">
                  {modalError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    value={username}
                    disabled={Boolean(editingUser)}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. ravi"
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono font-bold disabled:bg-slate-100 disabled:text-slate-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ravi Kumar"
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                  {editingUser ? 'New Password (leave blank to keep current)' : 'Password *'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={editingUser ? 'Enter new password to change' : 'Enter password'}
                    className="w-full border border-slate-300 rounded-xl p-2.5 pr-10 font-bold"
                    required={!editingUser}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold bg-white"
                  >
                    <option value="staff">Staff</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Optional"
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold"
                  />
                </div>
              </div>

              {/* Multi-Company Assignment */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase text-slate-700">
                    Assign Companies (Select 1, 2, 3, or All 4)
                  </label>
                  <button
                    type="button"
                    onClick={selectAllCompanies}
                    className="text-[10px] font-black text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
                  >
                    Select All 4
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_COMPANIES.map((comp) => {
                    const checked = selectedCompanies.includes(comp.code);
                    return (
                      <label
                        key={comp.code}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border font-bold cursor-pointer transition-colors ${
                          checked
                            ? 'bg-indigo-50 border-indigo-400 text-indigo-950'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCompany(comp.code)}
                          className="w-4 h-4 accent-indigo-600"
                        />
                        <span>{comp.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>Account Active (can log in)</span>
              </label>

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
                  disabled={saving}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
