/**
 * ZRBC Europe - Central Information System API Service Client
 * Full-Stack API integration connecting React frontend with Express/DB backend
 */

// Store auth Bearer token strictly in memory (never persisted in localStorage)
let memoryAuthToken: string | null = null;

const getAuthToken = (): string | null => {
  return memoryAuthToken;
};

export const setAuthToken = (token: string | null) => {
  memoryAuthToken = token;
  if (!token && typeof window !== 'undefined') {
    localStorage.removeItem('zrbc_auth_token');
    localStorage.removeItem('zrbc_user');
  }
};

async function fetchJson<T>(url: string, options: RequestInit = {}, retries = 2): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(url, { ...options, headers });
  } catch (networkErr) {
    if (retries > 0) {
      await new Promise((r) => setTimeout(r, 900));
      return fetchJson<T>(url, options, retries - 1);
    }
    throw new Error('Impossible de joindre le serveur ZRBC. Vérifiez votre connexion ou réessayez dans quelques secondes.');
  }

  const rawText = await res.text();
  let data: any = null;
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    // Non-JSON response (e.g. proxy/gateway waking up or restarting)
    if (retries > 0 && (res.status >= 500 || res.status === 404 || rawText.includes('The page'))) {
      await new Promise((r) => setTimeout(r, 1000));
      return fetchJson<T>(url, options, retries - 1);
    }
    throw new Error(
      `Le serveur est momentanément en cours de démarrage (HTTP ${res.status}). Patientez quelques secondes puis réessayez.`
    );
  }

  if (!res.ok) {
    throw new Error(data?.error || `Erreur serveur (HTTP ${res.status})`);
  }
  return data;
}

export const api = {
  // Authentication & Access Control
  auth: {
    async getAuthorizedProfiles() {
      return fetchJson<{ ok: boolean; profiles: any[] }>('/api/auth/authorized-profiles');
    },
    async login(identifier: string, password: string) {
      const data = await fetchJson<{ ok: boolean; token: string; user: any }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password, email: identifier, username: identifier }),
      });
      if (data.token) setAuthToken(data.token);
      return data;
    },
    async changePassword(userId: string, newPassword: string, currentPassword?: string) {
      return fetchJson<{ ok: boolean; message: string; user: any }>('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ userId, newPassword, currentPassword }),
      });
    },
    async getMe() {
      return fetchJson<{ ok: boolean; authenticated: boolean; user: any }>('/api/auth/me');
    },
    async logout() {
      try {
        await fetchJson('/api/auth/logout', { method: 'POST' });
      } finally {
        setAuthToken(null);
      }
    },
  },

  // Direct Database Admin API
  db: {
    async getTables() {
      return fetchJson<{ ok: boolean; tables: { name: string; rowCount: number; sampleColumns: string[] }[] }>('/api/db/tables');
    },
    async getTableRows(table: string, params: { search?: string; limit?: number; offset?: number } = {}) {
      const q = new URLSearchParams();
      if (params.search) q.set('search', params.search);
      if (params.limit) q.set('limit', String(params.limit));
      if (params.offset) q.set('offset', String(params.offset));
      return fetchJson<{ ok: boolean; table: string; total: number; count: number; rows: any[] }>(`/api/db/tables/${table}?${q.toString()}`);
    },
    async insertRecord(table: string, record: any) {
      return fetchJson<{ ok: boolean; record: any }>(`/api/db/tables/${table}`, {
        method: 'POST',
        body: JSON.stringify(record),
      });
    },
    async updateRecord(table: string, id: string, updates: any) {
      return fetchJson<{ ok: boolean; record: any }>(`/api/db/tables/${table}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
    async deleteRecord(table: string, id: string) {
      return fetchJson<{ ok: boolean; message: string }>(`/api/db/tables/${table}/${id}`, {
        method: 'DELETE',
      });
    },
    async executeSql(sql: string) {
      return fetchJson<{
        ok: boolean;
        rows?: any[];
        rowCount?: number;
        affectedRows?: number;
        error?: string;
        executionTimeMs: number;
        sql: string;
      }>('/api/db/query', {
        method: 'POST',
        body: JSON.stringify({ sql }),
      });
    },
    async reset() {
      return fetchJson<{ ok: boolean; message: string }>('/api/db/reset', { method: 'POST' });
    },
    async export() {
      return fetch('/api/db/export').then((res) => res.text());
    },
    async import(json: string) {
      return fetchJson<{ ok: boolean; message: string }>('/api/db/import', {
        method: 'POST',
        body: JSON.stringify({ json }),
      });
    },
  },

  // Students & Academics
  students: {
    async getAll(params: { role?: string; country?: string | null } = {}) {
      const q = new URLSearchParams();
      if (params.role) q.set('role', params.role);
      if (params.country) q.set('country', params.country);
      return fetchJson<{ ok: boolean; count: number; students: any[] }>(`/api/students?${q.toString()}`);
    },
    async create(studentData: any) {
      return fetchJson<{ ok: boolean; student: any }>('/api/students', {
        method: 'POST',
        body: JSON.stringify(studentData),
      });
    },
    async update(id: string, updates: any) {
      return fetchJson<{ ok: boolean; student: any }>(`/api/students/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
  },

  // Countries
  countries: {
    async getAll() {
      return fetchJson<{ ok: boolean; countries: any[] }>('/api/countries');
    },
  },

  // Courses & Sessions
  courses: {
    async getAll() {
      return fetchJson<{ ok: boolean; courses: any[] }>('/api/courses');
    },
  },

  sessions: {
    async getAll() {
      return fetchJson<{ ok: boolean; sessions: any[] }>('/api/sessions');
    },
  },

  attendance: {
    async save(sessionId: string, records: { studentId: string; status: 'present' | 'absent' | 'excused' }[]) {
      return fetchJson<{ ok: boolean; message: string }>('/api/attendance', {
        method: 'POST',
        body: JSON.stringify({ sessionId, records }),
      });
    },
  },

  // Documents
  documents: {
    async getAll(params: { role?: string } = {}) {
      const q = new URLSearchParams();
      if (params.role) q.set('role', params.role);
      return fetchJson<{ ok: boolean; documents: any[] }>(`/api/documents?${q.toString()}`);
    },
    async create(doc: any) {
      return fetchJson<{ ok: boolean; document: any }>('/api/documents', {
        method: 'POST',
        body: JSON.stringify(doc),
      });
    },
  },

  // Translations
  translations: {
    async getAll() {
      return fetchJson<{ ok: boolean; translations: any[] }>('/api/translations');
    },
    async update(id: string, updates: any) {
      return fetchJson<{ ok: boolean; translation: any }>(`/api/translations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
  },

  // Payments
  payments: {
    async getAll(params: { role?: string; country?: string | null } = {}) {
      const q = new URLSearchParams();
      if (params.role) q.set('role', params.role);
      if (params.country) q.set('country', params.country);
      return fetchJson<{ ok: boolean; payments: any[] }>(`/api/payments?${q.toString()}`);
    },
    async create(paymentData: any) {
      return fetchJson<{ ok: boolean; payment: any }>('/api/payments', {
        method: 'POST',
        body: JSON.stringify(paymentData),
      });
    },
  },

  // Governance
  governance: {
    async getIssues(params: { role?: string; country?: string | null } = {}) {
      const q = new URLSearchParams();
      if (params.role) q.set('role', params.role);
      if (params.country) q.set('country', params.country);
      return fetchJson<{ ok: boolean; issues: any[] }>(`/api/governance/issues?${q.toString()}`);
    },
    async createIssue(issueData: any) {
      return fetchJson<{ ok: boolean; issue: any }>('/api/governance/issues', {
        method: 'POST',
        body: JSON.stringify(issueData),
      });
    },
    async updateIssue(id: string, updates: any) {
      return fetchJson<{ ok: boolean; issue: any }>(`/api/governance/issues/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
    async getMeetings() {
      return fetchJson<{ ok: boolean; meetings: any[] }>('/api/governance/meetings');
    },
  },

  // Audit Logs & Security
  audit: {
    async getAll() {
      return fetchJson<{ ok: boolean; logs: any[] }>('/api/audit');
    },
    async record(logData: any) {
      return fetchJson<{ ok: boolean; log: any }>('/api/audit', {
        method: 'POST',
        body: JSON.stringify(logData),
      });
    },
  },

  // KPIs
  kpis: {
    async get() {
      return fetchJson<{ ok: boolean; kpis: any }>('/api/kpis');
    },
  },
};
