import {
  User, Customer, Service, ServiceRate, Quotation, CalculationResult,
  CompanySetting
} from './types';

const rawBase = (((import.meta as any).env?.VITE_API_BASE_URL as string) || ((import.meta as any).env?.VITE_API_URL as string) || '/api').replace(/\/$/, '');
const BASE_URL = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}: ${response.statusText}`;
    try {
      // Clone response to avoid stream already read errors
      const cloned = response.clone();
      const text = await cloned.text();
      try {
        const errJson = JSON.parse(text);
        errorDetail = errJson.detail || errJson.message || text;
      } catch {
        if (text && text.length < 500) {
          errorDetail = text;
        }
      }
    } catch {
      // Keep default errorDetail
    }
    if (response.status === 500 && (errorDetail.includes('Internal Server Error') || errorDetail.includes('ECONNREFUSED') || errorDetail.includes('<html'))) {
      errorDetail = 'Backend server is offline or unreachable on port 8000. Please ensure the backend is running.';
    }
    throw new ApiError(errorDetail, response.status);
  }

  return response.json();
}

export const api = {
  auth: {
    login: async (email: string, password: string) => {
      const res = await request<{ access_token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('token', res.access_token);
      localStorage.setItem('user', JSON.stringify(res.user));
      return res;
    },
    me: () => request<User>('/auth/me'),
    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    getStoredUser: (): User | null => {
      const str = localStorage.getItem('user');
      return str ? JSON.parse(str) : null;
    },
    users: {
      list: () => request<User[]>('/auth/users'),
      create: (data: {
        username: string;
        full_name: string;
        password: string;
        role: string;
        company_code: string;
        phone?: string;
        is_active?: boolean;
      }) => request<User>('/auth/users', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      update: (id: string, data: {
        full_name?: string;
        password?: string;
        role?: string;
        company_code?: string;
        phone?: string;
        is_active?: boolean;
      }) => request<User>(`/auth/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
      delete: (id: string) => request<{ message: string; id: string }>(`/auth/users/${id}`, {
        method: 'DELETE',
      }),
    },
  },

  customers: {
    list: (search?: string) => {
      const q = search ? `?search=${encodeURIComponent(search)}` : '';
      return request<Customer[]>(`/customers${q}`);
    },
    get: (id: string) => request<Customer>(`/customers/${id}`),
    create: (data: Partial<Customer>) => request<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: Partial<Customer>) => request<Customer>(`/customers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  },

  services: {
    list: (params: { category?: string; company_code?: string; search?: string; is_active?: boolean } | string = {}) => {
      const q = new URLSearchParams();
      if (typeof params === 'string') {
        if (params) q.append('category', params);
      } else {
        if (params.category) q.append('category', params.category);
        if (params.company_code) q.append('company_code', params.company_code);
        if (params.search) q.append('search', params.search);
        if (params.is_active !== undefined) q.append('is_active', String(params.is_active));
      }
      const qs = q.toString();
      return request<Service[]>(`/services${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => request<Service>(`/services/${id}`),
    create: (data: Partial<Service>) => request<Service>('/services', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: Partial<Service>) => request<Service>(`/services/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => request<{ message: string }>(`/services/${id}`, {
      method: 'DELETE',
    }),
    addRate: (id: string, data: Partial<ServiceRate>) => request<ServiceRate>(`/services/${id}/rates`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },

  quotations: {
    getNextNumber: (company_code: string = 'kleanmaxpro', format_style: string = 'short') =>
      request<{ company_code: string; prefix: string; next_sequence: number; next_number: string }>(
        `/quotations/next-number?company_code=${encodeURIComponent(company_code)}&format_style=${encodeURIComponent(format_style)}`
      ),
    calculate: (payload: any) => request<CalculationResult>('/quotations/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
    list: (params: { search?: string; status?: string; customer_id?: string; company_code?: string; limit?: number; show_archived?: boolean } = {}) => {
      const q = new URLSearchParams();
      if (params.search) q.append('search', params.search);
      if (params.status) q.append('status', params.status);
      if (params.customer_id) q.append('customer_id', params.customer_id);
      if (params.company_code) q.append('company_code', params.company_code);
      if (params.show_archived) q.append('show_archived', 'true');
      if (params.limit !== undefined) q.append('limit', String(params.limit));
      return request<Quotation[]>(`/quotations?${q.toString()}`);
    },
    get: (id: string) => request<Quotation>(`/quotations/${id}`),
    create: (data: any) => request<Quotation>('/quotations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => request<Quotation>(`/quotations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
    submit: (id: string) => request<Quotation>(`/quotations/${id}/submit`, { method: 'POST' }),
    approve: (id: string) => request<Quotation>(`/quotations/${id}/approve`, { method: 'POST' }),
    reject: (id: string) => request<Quotation>(`/quotations/${id}/reject`, { method: 'POST' }),
    issue: (id: string) => request<Quotation>(`/quotations/${id}/issue`, { method: 'POST' }),
    cancel: (id: string) => request<Quotation>(`/quotations/${id}/cancel`, { method: 'POST' }),
    archive: (id: string) => request<{ message: string; id: string; status: string }>(`/quotations/${id}/archive`, { method: 'POST' }),
    unarchive: (id: string) => request<{ message: string; id: string; status: string }>(`/quotations/${id}/unarchive`, { method: 'POST' }),
    delete: (id: string) => request<{ message: string; id: string; status: string }>(`/quotations/${id}`, { method: 'DELETE' }),
    revise: (id: string, reason: string) => request<Quotation>(`/quotations/${id}/revise`, {
      method: 'POST',
      body: JSON.stringify({ revision_reason: reason }),
    }),
    getPdfUrl: (id: string) => `${BASE_URL}/quotations/${id}/pdf`,
    getDocxUrl: (id: string) => `${BASE_URL}/quotations/${id}/docx`,
    getHtmlUrl: (id: string) => `${BASE_URL}/quotations/${id}/html`,
    downloadPdf: async (id: string, filename?: string) => {
      const token = localStorage.getItem('token');
      const res = await fetch(`${BASE_URL}/quotations/${id}/pdf`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        let errDesc = `Failed to generate PDF (HTTP ${res.status})`;
        try {
          const text = await res.text();
          try {
            const parsed = JSON.parse(text);
            errDesc = parsed.detail || parsed.message || text;
          } catch {
            if (text && text.length < 300) errDesc = text;
          }
        } catch {
          // ignore
        }
        throw new Error(errDesc);
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const cleanName = (filename || `Quotation_${id}.pdf`).replace(/[\/\\?%*:|"<>]/g, '_');
      link.download = cleanName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => {
        try { window.URL.revokeObjectURL(url); } catch { /* ignore */ }
      }, 60000);
    },
    downloadDocx: async (id: string, filename?: string) => {
      const token = localStorage.getItem('token');
      const res = await fetch(`${BASE_URL}/quotations/${id}/docx`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        let errDesc = `Failed to generate Word document (HTTP ${res.status})`;
        try {
          const text = await res.text();
          try {
            const parsed = JSON.parse(text);
            errDesc = parsed.detail || parsed.message || text;
          } catch {
            if (text && text.length < 300) errDesc = text;
          }
        } catch {
          // ignore
        }
        throw new Error(errDesc);
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const cleanName = (filename || `Quotation_${id}.docx`).replace(/[\/\\?%*:|"<>]/g, '_');
      link.download = cleanName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => {
        try { window.URL.revokeObjectURL(url); } catch { /* ignore */ }
      }, 60000);
    },
  },

  company: {
    get: (code?: string) => {
      const q = code ? `?code=${encodeURIComponent(code)}` : '';
      return request<CompanySetting>(`/company${q}`);
    },
    getAll: () => request<CompanySetting[]>('/company/all'),
    getByIdentifier: (identifier: string) => request<CompanySetting>(`/company/${identifier}`),
    updateByIdentifier: (identifier: string, data: Partial<CompanySetting>) => request<CompanySetting>(`/company/${identifier}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    update: (data: Partial<CompanySetting>) => request<CompanySetting>('/company', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  },

  auditLogs: {
    list: (entity_type?: string) => {
      const q = entity_type ? `?entity_type=${encodeURIComponent(entity_type)}` : '';
      return request<any[]>(`/audit-logs${q}`);
    }
  }
};
