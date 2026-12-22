import React, { useState, useEffect } from 'react';
import { User } from '../services/types';
import { getDefaultHomePage, hasCompanyAccess, isSuperAdminUser } from '../utils/access';
import {
  ShieldCheck,
  ChevronDown,
  Building2,
  Users,
  FileText,
  Calculator,
  Paintbrush,
  Sun,
  LayoutDashboard,
  Layers,
  LogOut,
  Plus,
  Menu,
  X
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  currentPage: string;
  onNavigate: (page: string, params?: any) => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentPage,
  onNavigate,
  onLogout = () => { },
}) => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileSection, setExpandedMobileSection] = useState<string | null>(null);

  // Close mobile drawer and dropdowns automatically when back button is pressed
  useEffect(() => {
    const handlePopState = () => {
      setMobileMenuOpen(false);
      setActiveDropdown(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const toggleDropdown = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  const handleSubOptionClick = (page: string, params?: any) => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
    onNavigate(page, params);
  };

  const isSuperAdmin = isSuperAdminUser(currentUser);

  // Access control locks - strictly follow assigned companies
  const showSuperAdmin = isSuperAdmin;
  const showKmp = hasCompanyAccess(currentUser, 'kleanmaxpro');
  const showKlm = hasCompanyAccess(currentUser, 'kleanmax');
  const showUnp = hasCompanyAccess(currentUser, 'uniquepainters');
  const showCts = hasCompanyAccess(currentUser, 'cleantech');

  // Default home target
  const getHomeRoute = () => {
    return getDefaultHomePage(currentUser);
  };

  const isSuperAdminActive =
    currentPage.startsWith('superadmin') ||
    currentPage === 'settings' ||
    currentPage === 'customers' ||
    currentPage === 'users' ||
    (currentPage === 'quotations' && !currentPage.includes('_'));

  const isKmpActive = currentPage.startsWith('kleanmaxpro');
  const isKlmActive = currentPage.startsWith('kleanmax') && !currentPage.startsWith('kleanmaxpro');
  const isUnpActive = currentPage.startsWith('uniquepainters');
  const isCtsActive = currentPage.startsWith('cleantech');

  return (
    <>
      {/* Backdrop for closing dropdowns when clicking outside */}
      {activeDropdown && (
        <div
          className="fixed inset-0 z-40 bg-black/10 backdrop-blur-[0.5px]"
          onClick={() => setActiveDropdown(null)}
        />
      )}

      <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between sticky top-0 z-50 shadow-xs select-none">
        {/* Left: Brand Identity (Clean Company Typography - No AI Generated Logo) */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => handleSubOptionClick(getHomeRoute())}
            title="Go to Company Hub"
          >
            <div className="flex flex-col">
              <span className="font-black text-sm md:text-base tracking-tight text-slate-900 block leading-tight font-sans">
                KLEANMAX PRO QMS
              </span>
              <span className="text-[9px] uppercase font-black text-amber-600 tracking-wider">
                {isSuperAdmin ? 'Enterprise Operations' : `${currentUser?.full_name || 'Portal'} Mode`}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Locked Navigation Dropdowns per Account */}
        <nav className="hidden lg:flex items-center gap-1 sm:gap-2">
          {/* 1. Super Admin Dropdown */}
          {showSuperAdmin && (
            <div className="relative flex items-center">
              <div className={`flex items-center rounded-xl transition-all border ${isSuperAdminActive
                  ? 'bg-slate-900 text-amber-300 border-slate-950 font-black shadow-xs'
                  : activeDropdown === 'superadmin'
                    ? 'bg-slate-200 text-slate-950 border-slate-300'
                    : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-100 border-slate-200'
                }`}>
                <button
                  type="button"
                  onClick={() => handleSubOptionClick('dashboard')}
                  className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold cursor-pointer"
                  title="Open Super Admin Console Hub"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Super Admin</span>
                  <span className="sm:hidden">Admin</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => toggleDropdown('superadmin', e)}
                  className="px-1.5 py-2 hover:bg-black/10 rounded-r-xl transition-colors cursor-pointer"
                  title="Super Admin Menu"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'superadmin' ? 'rotate-180' : ''
                      }`}
                  />
                </button>
              </div>

              {activeDropdown === 'superadmin' && (
                <div className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-fade-in space-y-1">
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-amber-600 border-b border-slate-100 flex items-center justify-between">
                    <span>Super Admin Console</span>
                    <span className="text-[9px] bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded font-bold">Master</span>
                  </div>

                  <button
                    onClick={() => handleSubOptionClick('settings')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-amber-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Building2 className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Manage 4 Companies</div>
                      <div className="text-[10px] text-slate-500 font-normal">Letterhead banners, GSTIN & bank details</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('customers')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-sky-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-sky-600 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Customer Directory</div>
                      <div className="text-[10px] text-slate-500 font-normal">Master client accounts & addresses</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('quotations')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-emerald-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">All Past Records & Audit</div>
                      <div className="text-[10px] text-slate-500 font-normal">Global proposals across all 4 firms</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('cleantech_products')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-teal-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-teal-600 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Products</div>
                      <div className="text-[10px] text-slate-500 font-normal">All products, rates & images</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('users')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-violet-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-violet-600 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Users</div>
                      <div className="text-[10px] text-slate-500 font-normal">Add users, passwords & company access</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 2. Klean Max Pro Dropdown (Clicking Name opens Hub directly; Dropdown has strictly 2 items) */}
          {showKmp && (
            <div className="relative flex items-center">
              <div className={`flex items-center rounded-xl transition-all border ${isKmpActive
                  ? 'bg-amber-400 text-slate-950 border-amber-500 font-black shadow-xs'
                  : activeDropdown === 'kleanmaxpro'
                    ? 'bg-amber-100 text-amber-950 border-amber-300'
                    : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-100 border-slate-200'
                }`}>
                <button
                  type="button"
                  onClick={() => handleSubOptionClick('kleanmaxpro_dash')}
                  className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold cursor-pointer"
                  title="Open Klean Max Pro Hub"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span className="hidden sm:inline">Klean Max Pro</span>
                  <span className="sm:hidden">KMP</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => toggleDropdown('kleanmaxpro', e)}
                  className="px-1.5 py-2 hover:bg-black/5 rounded-r-xl transition-colors cursor-pointer"
                  title="KMP Quick Actions"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'kleanmaxpro' ? 'rotate-180' : ''
                      }`}
                  />
                </button>
              </div>

              {activeDropdown === 'kleanmaxpro' && (
                <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-fade-in space-y-1">
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-amber-600 border-b border-slate-100">
                    Klean Max Pro
                  </div>

                  <button
                    onClick={() => handleSubOptionClick('kleanmaxpro_area')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-amber-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Generate Quotation</div>
                      <div className="text-[10px] text-slate-500 font-normal">Floor scrubbing & area proposal</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('kleanmaxpro_quotes')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-amber-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Past Records</div>
                      <div className="text-[10px] text-slate-500 font-normal">View preview, Word (.docx) & PDF</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('cleantech_products')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-amber-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Products Directory</div>
                      <div className="text-[10px] text-slate-500 font-normal">Manage & edit products</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 3. Kleanmax Dropdown (Clicking Name opens Hub directly; Dropdown has strictly 2 items) */}
          {showKlm && (
            <div className="relative flex items-center">
              <div className={`flex items-center rounded-xl transition-all border ${isKlmActive
                  ? 'bg-emerald-600 text-white border-emerald-700 font-black shadow-xs'
                  : activeDropdown === 'kleanmax'
                    ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                    : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-100 border-slate-200'
                }`}>
                <button
                  type="button"
                  onClick={() => handleSubOptionClick('kleanmax_dash')}
                  className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold cursor-pointer"
                  title="Open Kleanmax Hub"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="hidden sm:inline">Kleanmax</span>
                  <span className="sm:hidden">KLM</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => toggleDropdown('kleanmax', e)}
                  className="px-1.5 py-2 hover:bg-black/5 rounded-r-xl transition-colors cursor-pointer"
                  title="KLM Quick Actions"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'kleanmax' ? 'rotate-180' : ''
                      }`}
                  />
                </button>
              </div>

              {activeDropdown === 'kleanmax' && (
                <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-fade-in space-y-1">
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-700 border-b border-slate-100">
                    Kleanmax
                  </div>

                  <button
                    onClick={() => handleSubOptionClick('kleanmax_generator')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-emerald-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-emerald-700 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Generate Quotation</div>
                      <div className="text-[10px] text-slate-500 font-normal">Cleaning service & spare parts proposal</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('kleanmax_quotes')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-emerald-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Past Records</div>
                      <div className="text-[10px] text-slate-500 font-normal">View preview, Word (.docx) & PDF</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('cleantech_products')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-emerald-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-emerald-700 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Products Directory</div>
                      <div className="text-[10px] text-slate-500 font-normal">Manage & edit products</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 4. Unique Painters Dropdown (Clicking Name opens Hub directly; Dropdown has strictly 2 items) */}
          {showUnp && (
            <div className="relative flex items-center">
              <div className={`flex items-center rounded-xl transition-all border ${isUnpActive
                  ? 'bg-[#1A5393] text-white border-[#154377] font-black shadow-xs'
                  : activeDropdown === 'uniquepainters'
                    ? 'bg-blue-100 text-blue-950 border-blue-300'
                    : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-100 border-slate-200'
                }`}>
                <button
                  type="button"
                  onClick={() => handleSubOptionClick('uniquepainters_dash')}
                  className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold cursor-pointer"
                  title="Open Unique Painters Hub"
                >
                  <span className="w-2 h-2 rounded-full bg-[#1A5393]" />
                  <span className="hidden sm:inline">Unique Painters</span>
                  <span className="sm:hidden">UNP</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => toggleDropdown('uniquepainters', e)}
                  className="px-1.5 py-2 hover:bg-black/5 rounded-r-xl transition-colors cursor-pointer"
                  title="UNP Quick Actions"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'uniquepainters' ? 'rotate-180' : ''
                      }`}
                  />
                </button>
              </div>

              {activeDropdown === 'uniquepainters' && (
                <div className="absolute left-0 sm:left-auto sm:right-0 md:left-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-fade-in space-y-1">
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-[#1A5393] border-b border-slate-100">
                    Unique Painters
                  </div>

                  <button
                    onClick={() => handleSubOptionClick('uniquepainters_generator')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-blue-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#1A5393] shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Generate Quotation</div>
                      <div className="text-[10px] text-slate-500 font-normal">Surface coating & painting proposal</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('uniquepainters_quotes')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-blue-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#1A5393] shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Past Records</div>
                      <div className="text-[10px] text-slate-500 font-normal">View preview, Word (.docx) & PDF</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('cleantech_products')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-blue-50 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-[#1A5393] shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Products Directory</div>
                      <div className="text-[10px] text-slate-500 font-normal">Manage & edit products</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 5. Cleantech Services Dropdown (Clicking Name opens Hub directly; Dropdown has strictly 2 items) */}
          {showCts && (
            <div className="relative flex items-center">
              <div className={`flex items-center rounded-xl transition-all border ${isCtsActive
                  ? 'bg-slate-950 text-white border-black font-black shadow-xs'
                  : activeDropdown === 'cleantech'
                    ? 'bg-slate-200 text-slate-950 border-slate-300'
                    : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-100 border-slate-200'
                }`}>
                <button
                  type="button"
                  onClick={() => handleSubOptionClick('cleantech_dash')}
                  className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold cursor-pointer"
                  title="Open Cleantech Services Hub"
                >
                  <span className="w-2 h-2 rounded-full bg-slate-950" />
                  <span className="hidden sm:inline">Cleantech Services</span>
                  <span className="sm:hidden">CTS</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => toggleDropdown('cleantech', e)}
                  className="px-1.5 py-2 hover:bg-black/5 rounded-r-xl transition-colors cursor-pointer"
                  title="CTS Quick Actions"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'cleantech' ? 'rotate-180' : ''
                      }`}
                  />
                </button>
              </div>

              {activeDropdown === 'cleantech' && (
                <div className="absolute right-0 md:left-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-fade-in space-y-1">
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-950 border-b border-slate-100">
                    Cleantech Services
                  </div>

                  <button
                    onClick={() => handleSubOptionClick('cleantech_generator')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-slate-950 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Generate Quotation</div>
                      <div className="text-[10px] text-slate-500 font-normal">Solar panels, facade & scheduled AMC</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('cleantech_quotes')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-slate-950 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Past Records</div>
                      <div className="text-[10px] text-slate-500 font-normal">View preview, Word (.docx) & PDF</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSubOptionClick('cleantech_products')}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-teal-700 shrink-0" />
                    <div>
                      <div className="font-extrabold text-slate-900">Products Directory</div>
                      <div className="text-[10px] text-slate-500 font-normal">Manage & edit Cleantech products</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Right Controls: Logout & Mobile Menu Hamburger */}
        <div className="flex items-center gap-2 shrink-0 pl-2">
          <button
            onClick={onLogout}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all cursor-pointer shadow-2xs"
            title="Log Out of QMS"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>

          {/* Mobile Menu Hamburger (Visible on mobile / tablets < lg) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            title="Toggle Navigation Menu"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-slate-900" /> : <Menu className="w-5 h-5 text-slate-900" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 shadow-2xl fixed top-16 left-0 right-0 max-h-[calc(100vh-4rem)] overflow-y-auto z-40 animate-fade-in p-4 space-y-3 font-sans">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Enterprise Navigation
            </span>
            <span className="text-[10px] font-bold text-amber-600 uppercase">
              {currentUser?.full_name || 'User'}
            </span>
          </div>

          <div className="space-y-2">
            {/* Super Admin Section */}
            {showSuperAdmin && (
              <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/50">
                <div
                  onClick={() => setExpandedMobileSection(expandedMobileSection === 'superadmin' ? null : 'superadmin')}
                  className="w-full flex items-center justify-between p-3 text-slate-900 font-extrabold text-xs cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Super Admin Console</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedMobileSection === 'superadmin' ? 'rotate-180' : ''}`} />
                </div>
                {expandedMobileSection === 'superadmin' && (
                  <div className="p-2 bg-white space-y-1 border-t border-slate-200 text-xs">
                    <button onClick={() => handleSubOptionClick('dashboard')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 font-bold text-slate-800 flex items-center gap-2">
                      <LayoutDashboard className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Console Hub</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('settings')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 font-bold text-slate-800 flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Manage 4 Companies</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('customers')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 font-bold text-slate-800 flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <span>Customer Directory</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('quotations')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 font-bold text-slate-800 flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>All Past Records & Audit</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('cleantech_products')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 font-bold text-slate-800 flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                      <span>Products</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('users')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 font-bold text-slate-800 flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                      <span>Users</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Klean Max Pro Section */}
            {showKmp && (
              <div className="rounded-xl border border-amber-200 overflow-hidden bg-amber-50/40">
                <div
                  onClick={() => setExpandedMobileSection(expandedMobileSection === 'kmp' ? null : 'kmp')}
                  className="w-full flex items-center justify-between p-3 text-slate-900 font-extrabold text-xs cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                    <span>Klean Max Pro</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedMobileSection === 'kmp' ? 'rotate-180' : ''}`} />
                </div>
                {expandedMobileSection === 'kmp' && (
                  <div className="p-2 bg-white space-y-1 border-t border-amber-200 text-xs">
                    <button onClick={() => handleSubOptionClick('kleanmaxpro_dash')} className="w-full text-left p-2.5 rounded-lg hover:bg-amber-50 font-bold text-slate-800 flex items-center gap-2">
                      <LayoutDashboard className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Company Hub</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('kleanmaxpro_area')} className="w-full text-left p-2.5 rounded-lg hover:bg-amber-50 font-bold text-slate-800 flex items-center gap-2">
                      <Plus className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Generate Quotation</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('kleanmaxpro_quotes')} className="w-full text-left p-2.5 rounded-lg hover:bg-amber-50 font-bold text-slate-800 flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Past Records</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('cleantech_products')} className="w-full text-left p-2.5 rounded-lg hover:bg-amber-50 font-bold text-slate-800 flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Products Directory</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Kleanmax Section */}
            {showKlm && (
              <div className="rounded-xl border border-emerald-200 overflow-hidden bg-emerald-50/40">
                <div
                  onClick={() => setExpandedMobileSection(expandedMobileSection === 'klm' ? null : 'klm')}
                  className="w-full flex items-center justify-between p-3 text-slate-900 font-extrabold text-xs cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                    <span>Kleanmax</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedMobileSection === 'klm' ? 'rotate-180' : ''}`} />
                </div>
                {expandedMobileSection === 'klm' && (
                  <div className="p-2 bg-white space-y-1 border-t border-emerald-200 text-xs">
                    <button onClick={() => handleSubOptionClick('kleanmax_dash')} className="w-full text-left p-2.5 rounded-lg hover:bg-emerald-50 font-bold text-slate-800 flex items-center gap-2">
                      <LayoutDashboard className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Company Hub</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('kleanmax_generator')} className="w-full text-left p-2.5 rounded-lg hover:bg-emerald-50 font-bold text-slate-800 flex items-center gap-2">
                      <Plus className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Generate Quotation</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('kleanmax_quotes')} className="w-full text-left p-2.5 rounded-lg hover:bg-emerald-50 font-bold text-slate-800 flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Past Records</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('cleantech_products')} className="w-full text-left p-2.5 rounded-lg hover:bg-emerald-50 font-bold text-slate-800 flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Products Directory</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Unique Painters Section */}
            {showUnp && (
              <div className="rounded-xl border border-blue-200 overflow-hidden bg-blue-50/40">
                <div
                  onClick={() => setExpandedMobileSection(expandedMobileSection === 'unp' ? null : 'unp')}
                  className="w-full flex items-center justify-between p-3 text-slate-900 font-extrabold text-xs cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1A5393] shrink-0" />
                    <span>Unique Painters</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedMobileSection === 'unp' ? 'rotate-180' : ''}`} />
                </div>
                {expandedMobileSection === 'unp' && (
                  <div className="p-2 bg-white space-y-1 border-t border-blue-200 text-xs">
                    <button onClick={() => handleSubOptionClick('uniquepainters_dash')} className="w-full text-left p-2.5 rounded-lg hover:bg-blue-50 font-bold text-slate-800 flex items-center gap-2">
                      <LayoutDashboard className="w-3.5 h-3.5 text-[#1A5393] shrink-0" />
                      <span>Company Hub</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('uniquepainters_generator')} className="w-full text-left p-2.5 rounded-lg hover:bg-blue-50 font-bold text-slate-800 flex items-center gap-2">
                      <Plus className="w-3.5 h-3.5 text-[#1A5393] shrink-0" />
                      <span>Generate Quotation</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('uniquepainters_quotes')} className="w-full text-left p-2.5 rounded-lg hover:bg-blue-50 font-bold text-slate-800 flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-[#1A5393] shrink-0" />
                      <span>Past Records</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('cleantech_products')} className="w-full text-left p-2.5 rounded-lg hover:bg-blue-50 font-bold text-slate-800 flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-[#1A5393] shrink-0" />
                      <span>Products Directory</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Cleantech Services Section */}
            {showCts && (
              <div className="rounded-xl border border-slate-300 overflow-hidden bg-slate-100/60">
                <div
                  onClick={() => setExpandedMobileSection(expandedMobileSection === 'cts' ? null : 'cts')}
                  className="w-full flex items-center justify-between p-3 text-slate-900 font-extrabold text-xs cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-950 shrink-0" />
                    <span>Cleantech Services</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedMobileSection === 'cts' ? 'rotate-180' : ''}`} />
                </div>
                {expandedMobileSection === 'cts' && (
                  <div className="p-2 bg-white space-y-1 border-t border-slate-300 text-xs">
                    <button onClick={() => handleSubOptionClick('cleantech_dash')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-100 font-bold text-slate-800 flex items-center gap-2">
                      <LayoutDashboard className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                      <span>Company Hub</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('cleantech_generator')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-100 font-bold text-slate-800 flex items-center gap-2">
                      <Plus className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                      <span>Generate Quotation</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('cleantech_quotes')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-100 font-bold text-slate-800 flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                      <span>Past Records</span>
                    </button>
                    <button onClick={() => handleSubOptionClick('cleantech_products')} className="w-full text-left p-2.5 rounded-lg hover:bg-slate-100 font-bold text-slate-800 flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span>Products Directory</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Logout Button */}
          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onLogout();
              }}
              className="w-full flex items-center justify-center gap-2 p-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl font-black text-xs transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out of QMS</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
