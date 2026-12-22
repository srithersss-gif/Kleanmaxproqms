import React, { useState, useEffect } from 'react';
import { User } from './services/types';
import { api } from './services/api';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { pageToPath, pathToPage } from './services/router';

// 5 Dashboards
import { Dashboard } from './pages/Dashboard'; // Merged Super Admin & 4 Companies Home
import { KleanmaxProDashboard } from './pages/KleanmaxProDashboard'; // Company 1: Kleanmax Pro
import { KleanmaxDashboard } from './pages/KleanmaxDashboard'; // Company 2: Kleanmax
import { UniquePaintersDashboard } from './pages/UniquePaintersDashboard'; // Company 3: Unique Painters
import { CleantechDashboard } from './pages/CleantechDashboard'; // Company 4: Cleantech Services
import { SuperAdminDashboard } from './pages/SuperAdminDashboard'; // Super Admin Console (Merged)

// Quotation & Operational Pages
import { QuotationsList } from './pages/QuotationsList';
import { QuotationCreate } from './pages/QuotationCreate';
import { QuotationEdit } from './pages/QuotationEdit';
import { QuotationDetail } from './pages/QuotationDetail';
import { Customers } from './pages/Customers';
import { ServicesCatalogue } from './pages/ServicesCatalogue';
import { CompanySettings } from './pages/CompanySettings';
import { KleanmaxProAreaQuotation } from './pages/KleanmaxProAreaQuotation';
import { KleanmaxSparesQuotation } from './pages/KleanmaxSparesQuotation';
import { KleanmaxSalesQuotation } from './pages/KleanmaxSalesQuotation';
import { KleanmaxGenerator } from './pages/KleanmaxGenerator';
import { UniquePaintersGenerator } from './pages/UniquePaintersGenerator';
import { CleantechGenerator } from './pages/CleantechGenerator';
import { CleantechProductsDirectory } from './pages/CleantechProductsDirectory';
import { UsersManagement } from './pages/UsersManagement';
import { PdfPreviewModal } from './components/quotation/PdfPreviewModal';
import { getDefaultHomePage, hasCompanyAccess, isSuperAdminUser } from './utils/access';

const canAccessPage = (user: User | null, page: string, params: any = {}): boolean => {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;

  if (page === 'users' || page === 'settings' || page === 'superadmin_dash') {
    return false;
  }
  if (page.startsWith('kleanmaxpro')) {
    return hasCompanyAccess(user, 'kleanmaxpro');
  }
  if (page.startsWith('kleanmax')) {
    return hasCompanyAccess(user, 'kleanmax');
  }
  if (page.startsWith('uniquepainters')) {
    return hasCompanyAccess(user, 'uniquepainters');
  }
  if (page === 'cleantech_dash' || page === 'cleantech_generator' || page === 'cleantech_quotes') {
    return hasCompanyAccess(user, 'cleantech');
  }
  if (page === 'quotation_edit' && params?.company_code && params.company_code !== 'all') {
    return hasCompanyAccess(user, params.company_code);
  }
  return true;
};

export const App: React.FC = () => {
  const initialRoute = pathToPage(window.location.pathname, window.location.search);
  const [currentUser, setCurrentUser] = useState<User | null>(() => api.auth.getStoredUser());
  const [currentPage, setCurrentPage] = useState<string>(() => {
    const user = api.auth.getStoredUser();
    if (!user) return 'login';
    const requested = initialRoute.page || getDefaultHomePage(user);
    return canAccessPage(user, requested, initialRoute.params) ? requested : getDefaultHomePage(user);
  });
  const [pageParams, setPageParams] = useState<any>(() => initialRoute.params || {});

  // Global PDF preview modal
  const [previewQuotationId, setPreviewQuotationId] = useState<string | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState<boolean>(false);

  // Synchronize browser history and popstate (Back/Forward navigation)
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      // If modal was open, close it cleanly on back navigation
      setPreviewModalOpen(false);
      setPreviewQuotationId(null);

      if (e.state && e.state.page) {
        setCurrentPage(e.state.page);
        setPageParams(e.state.params || {});
      } else {
        const route = pathToPage(window.location.pathname, window.location.search);
        setCurrentPage(route.page);
        setPageParams(route.params);
      }
    };

    window.addEventListener('popstate', onPopState);

    // Initial URL sync and history state registration
    const targetUrl = pageToPath(currentPage, pageParams);
    window.history.replaceState({ page: currentPage, params: pageParams }, '', targetUrl);

    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Handle successful login
  const handleLoginSuccess = (user: User) => {
    try {
      sessionStorage.removeItem('kmp_cached_quotations_active');
    } catch { /* ignore */ }
    setCurrentUser(user);
    const targetPage = getDefaultHomePage(user);
    const targetUrl = pageToPath(targetPage);
    window.history.pushState({ page: targetPage }, '', targetUrl);
    setCurrentPage(targetPage);
    setPageParams({});
  };

  // Handle logout
  const handleLogout = () => {
    try {
      sessionStorage.removeItem('kmp_cached_quotations_active');
    } catch { /* ignore */ }
    api.auth.logout();
    setCurrentUser(null);
    window.history.pushState(null, '', '/login');
    setCurrentPage('login');
    setPageParams({});
  };

  // Navigation with Real URL routing and strict company access control
  const handleNavigate = (page: string, params: any = {}) => {
    if (!currentUser) return;

    const targetPage = canAccessPage(currentUser, page, params)
      ? page
      : getDefaultHomePage(currentUser);
    const targetParams = targetPage === page ? params : {};
    const targetUrl = pageToPath(targetPage, targetParams);
    const currentUrl = window.location.pathname + window.location.search;
    if (currentUrl !== targetUrl) {
      window.history.pushState({ page: targetPage, params: targetParams }, '', targetUrl);
    }

    setCurrentPage(targetPage);
    setPageParams(targetParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPreview = (quotationId: string) => {
    setPreviewQuotationId(quotationId);
    setPreviewModalOpen(true);
  };

  // If user is not logged in, directly show Login page first
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const renderCurrentPage = () => {
    const safePage = canAccessPage(currentUser, currentPage, pageParams)
      ? currentPage
      : getDefaultHomePage(currentUser);

    switch (safePage) {
      // MERGED HOME & SUPER ADMIN
      case 'dashboard':
      case 'superadmin_dash':
        return (
          <Dashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );

      // DASHBOARD 2: COMPANY 1 - KLEANMAX PRO
      case 'kleanmaxpro_dash':
        return (
          <KleanmaxProDashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );
      case 'kleanmaxpro_area':
        return (
          <KleanmaxProAreaQuotation
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            quotationId={pageParams?.id}
          />
        );
      case 'kleanmaxpro_quotes':
        return (
          <QuotationsList
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            defaultBrandFilter="kleanmaxpro"
          />
        );

      // DASHBOARD 3: COMPANY 2 - KLEANMAX
      case 'kleanmax_dash':
        return (
          <KleanmaxDashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );
      case 'kleanmax_generator':
      case 'kleanmax_spares':
        return (
          <KleanmaxGenerator
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            quotationId={pageParams?.id}
          />
        );
      case 'kleanmax_sales':
        return (
          <KleanmaxSalesQuotation
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );
      case 'kleanmax_quotes':
        return (
          <QuotationsList
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            defaultBrandFilter="kleanmax"
          />
        );

      // DASHBOARD 4: COMPANY 3 - UNIQUE PAINTERS
      case 'uniquepainters_dash':
        return (
          <UniquePaintersDashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );
      case 'uniquepainters_generator':
        return (
          <UniquePaintersGenerator
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            quotationId={pageParams?.id}
          />
        );
      case 'uniquepainters_quotes':
        return (
          <QuotationsList
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            defaultBrandFilter="uniquepainters"
          />
        );

      // DASHBOARD 5: COMPANY 4 - CLEANTECH SERVICES
      case 'cleantech_dash':
        return (
          <CleantechDashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );
      case 'cleantech_generator':
        return (
          <CleantechGenerator
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            quotationId={pageParams?.id}
          />
        );
      case 'cleantech_quotes':
        return (
          <QuotationsList
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            defaultBrandFilter="cleantech"
          />
        );
      case 'cleantech_products':
        return (
          <CleantechProductsDirectory
            currentUser={currentUser}
            onNavigate={handleNavigate}
          />
        );

      // UNIFIED ADMIN: SHARED & MANAGEMENT PAGES
      case 'quotations':
        return (
          <QuotationsList
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            defaultBrandFilter="all"
          />
        );
      case 'create_quotation':
        return (
          <QuotationCreate
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
            initialQuotation={pageParams}
          />
        );
      case 'quotation_edit':
        return (
          <QuotationEdit
            quotationId={pageParams?.id}
            initialCompanyCode={pageParams?.company_code || currentUser?.company_code}
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );
      case 'quotation_detail':
        return (
          <QuotationDetail
            quotationId={pageParams?.id}
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );
      case 'customers':
        return (
          <Customers
            currentUser={currentUser}
            onNavigate={handleNavigate}
          />
        );
      case 'services':
        return (
          <ServicesCatalogue
            currentUser={currentUser}
          />
        );
      case 'users':
        return (
          <UsersManagement
            currentUser={currentUser}
            onNavigate={handleNavigate}
          />
        );
      case 'settings':
        return (
          <CompanySettings
            currentUser={currentUser}
            initialTab={pageParams?.tab || (currentUser?.company_code !== 'all' ? currentUser?.company_code : 'kleanmaxpro')}
            onNavigate={handleNavigate}
          />
        );
      default:
        return (
          <Dashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenPreview={handleOpenPreview}
          />
        );
    }
  };

  return (
    <Layout
      currentPage={currentPage}
      currentUser={currentUser}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    >
      {renderCurrentPage()}

      {/* Global Quotation PDF Preview Modal */}
      <PdfPreviewModal
        quotationId={previewQuotationId}
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        onNavigate={handleNavigate}
      />
    </Layout>
  );
};

export default App;
