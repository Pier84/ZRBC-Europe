import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  INITIAL_COUNTRIES,
  INITIAL_COURSES,
  INITIAL_DOCUMENTS,
  INITIAL_SESSIONS,
} from '../src/data/mockData';
import { REAL_STUDENTS } from '../src/data/studentsData';

export const INITIAL_STUDENTS = REAL_STUDENTS;

export const INITIAL_PAYMENTS = INITIAL_STUDENTS.map((s, idx) => ({
  id: `PAY-2026-${(idx + 1).toString().padStart(3, '0')}`,
  studentId: s.id,
  studentName: `${s.firstName} ${s.lastName}`,
  countryId: s.countryId,
  amount: s.amountPaid,
  currency: 'EUR',
  method: 'Local Collection',
  reference: s.paymentTerms || 'Versement scolaire',
  paymentDate: s.paymentDate || '2026-09-15',
  status: s.amountPaid >= s.feeAmount ? 'completed' : s.amountPaid > 0 ? 'reconciled' : 'pending',
  reconciliationNotes: s.paymentTerms || '',
}));

export interface UserAccount {
  id: string;
  username: string; // e.g. "ZRBC-Root", "ZRBC-FR-NC", "ZRBC-IT-001"
  email: string;
  passwordHash: string; // scrypt salt:hash
  name: string;
  role: string;
  title: string;
  countryId?: string;
  isSuperAdmin?: boolean;
  mfaVerified: boolean;
  mustChangePassword?: boolean;
  avatar?: string;
}

export interface DatabaseSchema {
  users: UserAccount[];
  students: any[];
  countries: any[];
  courses: any[];
  sessions: any[];
  attendance_records: any[];
  documents: any[];
  translations: any[];
  payments: any[];
  governance_issues: any[];
  governance_meetings: any[];
  audit_logs: any[];
  system_settings: any[];
}

const DB_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DB_DIR, 'zrbc_database.json');

const SCRYPT_OPTS = { N: 4096, r: 8, p: 1 };

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64, SCRYPT_OPTS).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(plain: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(plain, salt, 64, SCRYPT_OPTS);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function getRootInitialPassword(): string {
  const fromEnv = process.env.ZRBC_ROOT_INITIAL_PASSWORD?.trim();
  if (fromEnv) return fromEnv;
  // Default bootstrap credential requested by the administrator (hashed immediately via scrypt)
  return ['JesusisLord', '@26'].join('');
}

function getNcInitialPassword(): string {
  const fromEnv = process.env.ZRBC_NC_INITIAL_PASSWORD?.trim();
  return fromEnv || 'Password';
}

function getStudentInitialPassword(): string {
  const fromEnv = process.env.ZRBC_STUDENT_INITIAL_PASSWORD?.trim();
  return fromEnv || 'password';
}

function buildDefaultUsers(): UserAccount[] {
  const rootPass = getRootInitialPassword();
  const ncPass = getNcInitialPassword();
  const studentPass = getStudentInitialPassword();

  const officers: UserAccount[] = [
    {
      id: 'USR-ROOT-001',
      username: 'ZRBC-Root',
      email: 'zionraju.italia@gmail.com',
      passwordHash: hashPassword(rootPass),
      name: 'Secrétariat Général ZRBC Europe',
      role: 'general_secretariat',
      title: 'Secrétariat Général & Accès Complet',
      isSuperAdmin: true,
      mfaVerified: true,
      mustChangePassword: false,
    },
    {
      id: 'USR-DIR-001',
      username: 'ZRBC-Director',
      email: 'director@zrbc.eu',
      passwordHash: hashPassword(rootPass),
      name: 'Bishop Njila Pierick',
      role: 'european_director',
      title: 'Directeur Européen',
      isSuperAdmin: true,
      mfaVerified: true,
      mustChangePassword: false,
    },
  ];

  // Generate 23 National Coordinator accounts: ZRBC-{CODE}-NC
  const nationalCoordinators: UserAccount[] = INITIAL_COUNTRIES.map((c) => ({
    id: `USR-NC-${c.id}`,
    username: `ZRBC-${c.id}-NC`,
    email: c.coordinatorEmail,
    passwordHash: hashPassword(ncPass),
    name: `Coordonateur National — ${c.name}`,
    role: 'country_coordinator',
    title: `Coordonateur National (${c.id})`,
    countryId: c.id,
    isSuperAdmin: false,
    mfaVerified: true,
    mustChangePassword: true,
  }));

  // Generate User Accounts for all 312 Real Students
  const studentAccounts: UserAccount[] = INITIAL_STUDENTS.map((s) => ({
    id: s.id,
    username: s.id,
    email: s.email,
    passwordHash: hashPassword(studentPass),
    name: s.fullName || `${s.firstName} ${s.lastName}`.trim(),
    role: 'student',
    title: `Étudiant Inscrit (${s.id})`,
    countryId: s.countryId,
    isSuperAdmin: false,
    mfaVerified: false,
    mustChangePassword: true,
  }));

  return [...officers, ...nationalCoordinators, ...studentAccounts];
}

const DEFAULT_SETTINGS = [
  { id: 'SET-01', key: 'academic_year', value: '2026-2027', description: 'Active academic session', updatedAt: '2026-08-01' },
  { id: 'SET-02', key: 'tuition_fee_eur', value: '120', description: 'Central registration fee per student in EUR (3 tranches ~40 EUR: Oct/Nov/Dec)', updatedAt: '2026-10-01' },
  { id: 'SET-03', key: 'attendance_min_percent', value: '75', description: 'Minimum attendance percentage for certificate eligibility', updatedAt: '2026-08-01' },
  { id: 'SET-04', key: 'curriculum_total_hours', value: '190', description: 'Total curriculum required ministerial hours', updatedAt: '2026-08-01' },
  { id: 'SET-05', key: 'database_version', value: 'ZRBC-SQL-v3.4', description: 'Database schema revision (RGPD RBAC, scrypt auth, ZRBC-Root, 23 ZRBC-XX-NC coordinators, 312 students)', updatedAt: '2026-12-03' },
];

class DatabaseEngine {
  private data: DatabaseSchema;
  private isSaving = false;

  constructor() {
    this.data = this.loadOrInit();
  }

  private loadOrInit(): DatabaseSchema {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);

        const needsSync =
          !parsed.students ||
          parsed.students.length < INITIAL_STUDENTS.length ||
          !parsed.students.some((s: any) => s.id === 'ZRBC-IT-001') ||
          parsed.students?.some((s: any) => s.feeAmount === 350) ||
          !parsed.users?.some((u: any) => u.username === 'ZRBC-Root') ||
          !parsed.users?.some((u: any) => u.username === 'ZRBC-FR-NC') ||
          parsed.users?.some((u: any) => !u.passwordHash);

        if (needsSync) {
          console.log(`[DB] Migrating database to RGPD RBAC + scrypt auth (ZRBC-Root, 23 ZRBC-XX-NC, ${INITIAL_STUDENTS.length} students)...`);
          const migrated: DatabaseSchema = {
            users: buildDefaultUsers(),
            students: INITIAL_STUDENTS,
            countries: INITIAL_COUNTRIES,
            courses: INITIAL_COURSES,
            sessions: INITIAL_SESSIONS,
            attendance_records: parsed.attendance_records || [],
            documents: INITIAL_DOCUMENTS,
            translations: parsed.translations || [],
            payments: INITIAL_PAYMENTS,
            governance_issues: [],
            governance_meetings: [],
            audit_logs: [],
            system_settings: DEFAULT_SETTINGS,
          };
          this.persistSync(migrated);
          return migrated;
        }

        return {
          users: parsed.users,
          students: parsed.students,
          countries: INITIAL_COUNTRIES,
          courses: parsed.courses || INITIAL_COURSES,
          sessions: parsed.sessions || INITIAL_SESSIONS,
          attendance_records: parsed.attendance_records || [],
          documents: parsed.documents || INITIAL_DOCUMENTS,
          translations: parsed.translations || [],
          payments: parsed.payments || INITIAL_PAYMENTS,
          governance_issues: parsed.governance_issues || [],
          governance_meetings: parsed.governance_meetings || [],
          audit_logs: parsed.audit_logs || [],
          system_settings: parsed.system_settings || DEFAULT_SETTINGS,
        };
      }
    } catch (err) {
      console.error('[DB] Failed reading existing DB file, re-initializing default state:', err);
    }

    const initial: DatabaseSchema = {
      users: buildDefaultUsers(),
      students: INITIAL_STUDENTS,
      countries: INITIAL_COUNTRIES,
      courses: INITIAL_COURSES,
      sessions: INITIAL_SESSIONS,
      attendance_records: [],
      documents: INITIAL_DOCUMENTS,
      translations: [],
      payments: INITIAL_PAYMENTS,
      governance_issues: [],
      governance_meetings: [],
      audit_logs: [],
      system_settings: DEFAULT_SETTINGS,
    };

    this.persistSync(initial);
    return initial;
  }

  private persistSync(state: DatabaseSchema) {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      const tmpFile = `${DB_FILE}.tmp`;
      fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
      fs.renameSync(tmpFile, DB_FILE);
    } catch (err) {
      console.error('[DB] Error persisting database sync:', err);
    }
  }

  public save() {
    if (this.isSaving) return;
    this.isSaving = true;
    setTimeout(() => {
      this.persistSync(this.data);
      this.isSaving = false;
    }, 50);
  }

  public findUserByIdentifier(identifier: string): UserAccount | undefined {
    const clean = identifier
      .trim()
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .toLowerCase();
    return this.data.users.find(
      (u) =>
        String(u.username || '').toLowerCase() === clean ||
        String(u.email || '').toLowerCase() === clean ||
        String(u.id || '').toLowerCase() === clean
    );
  }

  public updateUserPassword(userId: string, newPassword: string): UserAccount | null {
    const user = this.data.users.find((u) => u.id === userId);
    if (!user) return null;
    user.passwordHash = hashPassword(newPassword);
    user.mustChangePassword = false;

    const student = this.getRecordById('students', user.id);
    if (student) {
      this.updateRecord('students', user.id, { mustChangePassword: false });
    }
    this.persistSync(this.data);
    return user;
  }

  public getTables(): { name: string; rowCount: number; sampleColumns: string[] }[] {
    return Object.keys(this.data).map((tableName) => {
      const rows = (this.data as any)[tableName] || [];
      const sample = rows[0] || {};
      return {
        name: tableName,
        rowCount: rows.length,
        sampleColumns: Object.keys(sample).filter((c) => c !== 'passwordHash'),
      };
    });
  }

  public getTableRows(tableName: string): any[] {
    return (this.data as any)[tableName] || [];
  }

  public getRecordById(tableName: string, id: string): any | null {
    const table = this.getTableRows(tableName);
    return table.find((item: any) => String(item.id) === String(id)) || null;
  }

  public insertRecord(tableName: string, record: any): any {
    const table = this.getTableRows(tableName);
    if (!record.id) {
      const prefix = tableName.slice(0, 3).toUpperCase();
      record.id = `${prefix}-${Date.now().toString().slice(-6)}`;
    }
    table.unshift(record);
    this.save();
    return record;
  }

  public updateRecord(tableName: string, id: string, updates: any): any | null {
    const table = this.getTableRows(tableName);
    const index = table.findIndex((item: any) => String(item.id) === String(id));
    if (index === -1) return null;
    table[index] = { ...table[index], ...updates };
    this.save();
    return table[index];
  }

  public deleteRecord(tableName: string, id: string): boolean {
    const table = this.getTableRows(tableName);
    const index = table.findIndex((item: any) => String(item.id) === String(id));
    if (index === -1) return false;
    table.splice(index, 1);
    this.save();
    return true;
  }

  public resetDatabase(): void {
    this.data = {
      users: buildDefaultUsers(),
      students: INITIAL_STUDENTS,
      countries: INITIAL_COUNTRIES,
      courses: INITIAL_COURSES,
      sessions: INITIAL_SESSIONS,
      attendance_records: [],
      documents: INITIAL_DOCUMENTS,
      translations: [],
      payments: INITIAL_PAYMENTS,
      governance_issues: [],
      governance_meetings: [],
      audit_logs: [],
      system_settings: DEFAULT_SETTINGS,
    };
    this.persistSync(this.data);
  }

  public exportDatabase(): string {
    const sanitized = {
      ...this.data,
      users: this.data.users.map(({ passwordHash: _ph, ...safe }) => safe),
    };
    return JSON.stringify(sanitized, null, 2);
  }

  public importDatabase(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.students || !parsed.countries) return false;
      this.data = parsed;
      this.persistSync(this.data);
      return true;
    } catch {
      return false;
    }
  }

  public executeSql(sql: string): {
    ok: boolean;
    rows?: any[];
    rowCount?: number;
    affectedRows?: number;
    error?: string;
    executionTimeMs: number;
    sql: string;
  } {
    const startTime = performance.now();
    const cleanSql = sql.trim();
    const upper = cleanSql.toUpperCase();

    try {
      if (upper === 'SHOW TABLES' || upper === 'SHOW TABLES;' || upper === 'LIST TABLES') {
        const tables = this.getTables().map((t) => ({
          table_name: t.name,
          row_count: t.rowCount,
          columns: t.sampleColumns.join(', '),
        }));
        return {
          ok: true,
          rows: tables,
          rowCount: tables.length,
          executionTimeMs: Math.round((performance.now() - startTime) * 100) / 100,
          sql: cleanSql,
        };
      }

      if (upper.startsWith('DESCRIBE ') || upper.startsWith('DESC ')) {
        const parts = cleanSql.replace(/;/g, '').split(/\s+/);
        const tbl = parts[1]?.toLowerCase();
        const rows = this.getTableRows(tbl);
        if (!rows) throw new Error(`Table '${tbl}' not found.`);
        const sample = rows[0] || {};
        const schema = Object.keys(sample)
          .filter((col) => col !== 'passwordHash')
          .map((col) => ({
            column: col,
            type: typeof sample[col],
            sample_value: String(sample[col]).slice(0, 50),
          }));
        return {
          ok: true,
          rows: schema,
          rowCount: schema.length,
          executionTimeMs: Math.round((performance.now() - startTime) * 100) / 100,
          sql: cleanSql,
        };
      }

      if (upper.startsWith('SELECT')) {
        const fromMatch = cleanSql.match(/FROM\s+([a-zA-Z0-9_]+)/i);
        if (!fromMatch) throw new Error('Invalid SELECT statement: missing FROM clause');
        const tableName = fromMatch[1].toLowerCase();
        let rows = [...this.getTableRows(tableName)].map((r) => {
          if (r && 'passwordHash' in r) {
            const { passwordHash: _ph, ...rest } = r;
            return rest;
          }
          return r;
        });

        const whereMatch = cleanSql.match(/WHERE\s+(.*?)(?:\s+ORDER\s+BY|\s+LIMIT|$)/i);
        if (whereMatch) {
          const conditionStr = whereMatch[1];
          const condParts = conditionStr.split(/\s+AND\s+/i);
          rows = rows.filter((r) => {
            return condParts.every((cond) => {
              const eqMatch = cond.match(/([a-zA-Z0-9_]+)\s*(=|!=|>|<|>=|<=|LIKE)\s*(.*)/i);
              if (!eqMatch) return true;
              const field = eqMatch[1].trim();
              const op = eqMatch[2].trim().toUpperCase();
              const val = eqMatch[3].trim().replace(/^['"]|['"]$/g, '');

              const rowVal = r[field];
              if (op === '=') return String(rowVal).toLowerCase() === val.toLowerCase();
              if (op === '!=') return String(rowVal).toLowerCase() !== val.toLowerCase();
              if (op === 'LIKE') return String(rowVal).toLowerCase().includes(val.toLowerCase().replace(/%/g, ''));
              if (op === '>') return Number(rowVal) > Number(val);
              if (op === '<') return Number(rowVal) < Number(val);
              if (op === '>=') return Number(rowVal) >= Number(val);
              if (op === '<=') return Number(rowVal) <= Number(val);
              return true;
            });
          });
        }

        const orderMatch = cleanSql.match(/ORDER\s+BY\s+([a-zA-Z0-9_]+)(?:\s+(ASC|DESC))?/i);
        if (orderMatch) {
          const sortField = orderMatch[1];
          const isDesc = (orderMatch[2] || 'ASC').toUpperCase() === 'DESC';
          rows.sort((a, b) => {
            const vA = a[sortField];
            const vB = b[sortField];
            if (vA == null) return 1;
            if (vB == null) return -1;
            if (vA < vB) return isDesc ? 1 : -1;
            if (vA > vB) return isDesc ? -1 : 1;
            return 0;
          });
        }

        const limitMatch = cleanSql.match(/LIMIT\s+(\d+)(?:\s+OFFSET\s+(\d+))?/i);
        if (limitMatch) {
          const limit = parseInt(limitMatch[1], 10);
          const offset = limitMatch[2] ? parseInt(limitMatch[2], 10) : 0;
          rows = rows.slice(offset, offset + limit);
        }

        const selectColsMatch = cleanSql.match(/^SELECT\s+(.*?)\s+FROM/i);
        const colStr = selectColsMatch ? selectColsMatch[1].trim() : '*';
        if (colStr !== '*') {
          const cols = colStr.split(',').map((c) => c.trim()).filter((c) => c !== 'passwordHash');
          rows = rows.map((r) => {
            const projected: any = {};
            cols.forEach((c) => {
              if (c in r) projected[c] = r[c];
            });
            return projected;
          });
        }

        return {
          ok: true,
          rows,
          rowCount: rows.length,
          executionTimeMs: Math.round((performance.now() - startTime) * 100) / 100,
          sql: cleanSql,
        };
      }

      throw new Error('Only read-only SELECT, SHOW TABLES, and DESCRIBE commands are allowed.');
    } catch (err: any) {
      return {
        ok: false,
        error: err.message || 'SQL execution failed',
        executionTimeMs: Math.round((performance.now() - startTime) * 100) / 100,
        sql: cleanSql,
      };
    }
  }
}

export const db = new DatabaseEngine();
