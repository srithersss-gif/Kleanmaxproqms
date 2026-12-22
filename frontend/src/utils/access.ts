import { User } from '../services/types';

export const ALL_COMPANIES = [
  { code: 'kleanmaxpro', name: 'Klean Max Pro', short: 'KMP' },
  { code: 'kleanmax', name: 'Kleanmax', short: 'KLM' },
  { code: 'uniquepainters', name: 'Unique Painters', short: 'UNP' },
  { code: 'cleantech', name: 'Cleantech Services', short: 'CTS' },
] as const;

export type CompanyCode = (typeof ALL_COMPANIES)[number]['code'];

export function getAssignedCompanies(user: User | null | undefined): CompanyCode[] {
  if (!user) return [];
  const raw = (user.company_code || '').toLowerCase().trim();
  if (!raw || raw === 'all') {
    return ALL_COMPANIES.map((c) => c.code);
  }
  const parts = raw
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  const valid = ALL_COMPANIES.map((c) => c.code).filter((code) => parts.includes(code));
  return valid.length > 0 ? valid : [];
}

export function isSuperAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;
  const raw = (user.company_code || '').toLowerCase().trim();
  return user.role === 'admin' && (!raw || raw === 'all');
}

export function hasCompanyAccess(user: User | null | undefined, code: CompanyCode): boolean {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  return getAssignedCompanies(user).includes(code);
}

export function getDefaultHomePage(user: User | null | undefined): string {
  if (isSuperAdminUser(user)) return 'dashboard';
  const assigned = getAssignedCompanies(user);
  if (assigned.length === 1) {
    const only = assigned[0];
    if (only === 'kleanmaxpro') return 'kleanmaxpro_dash';
    if (only === 'kleanmax') return 'kleanmax_dash';
    if (only === 'uniquepainters') return 'uniquepainters_dash';
    if (only === 'cleantech') return 'cleantech_dash';
  }
  return 'dashboard';
}
