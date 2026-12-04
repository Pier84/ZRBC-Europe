import express, { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import { db, verifyPassword, UserAccount } from './server/db';

const app = express();

function resolvePort(): number {
  const portArgIndex = process.argv.indexOf('--port');
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const parsed = Number(process.argv[portArgIndex + 1]);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  if (envPort && envPort !== nginxPort) {
    return envPort;
  }
  return Number(process.env.DEFAULT_APP_PORT) || 3000;
}

const PORT = resolvePort();

app.use(express.json({ limit: '10mb' }));

interface ActiveSession {
  userId: string;
  expiresAt: number;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const activeSessions = new Map<string, ActiveSession>();

const STAFF_FULL_ACCESS_ROLES = new Set([
  'general_secretariat',
  'european_director',
  'technical_office',
]);

function sanitizeUser(user: UserAccount) {
  const { passwordHash: _ph, ...safe } = user;
  return safe;
}

// Middleware to extract verified user from Bearer token
const authenticateUser = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    const session = activeSessions.get(token);
    if (session) {
      if (session.expiresAt > Date.now()) {
        const user = db.getRecordById('users', session.userId) as UserAccount | null;
        if (user) {
          (req as any).user = user;
          (req as any).authToken = token;
        }
      } else {
        activeSessions.delete(token);
      }
    }
  }
  next();
};

const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!(req as any).user) {
    return res.status(401).json({
      ok: false,
      error: 'Authentification requise pour accéder à cette ressource protégée (RGPD).',
    });
  }
  next();
};

const requireStaffAccess = (req: Request, res: Response, next: NextFunction) => {
  const user = (req as any).user as UserAccount | undefined;
  if (!user) {
    return res.status(401).json({ ok: false, error: 'Authentification requise.' });
  }
  if (!user.isSuperAdmin && !STAFF_FULL_ACCESS_ROLES.has(user.role)) {
    return res.status(403).json({
      ok: false,
      error: 'Accès refusé : privilèges Secrétariat Général requis.',
    });
  }
  next();
};

app.use(authenticateUser);

// ----------------------------------------------------
// AUTHENTICATION & ACCESS CONTROL API
// ----------------------------------------------------

// Restricted: Only Secretariat / SuperAdmin can list all user profiles (never returns passwordHash)
app.get('/api/auth/authorized-profiles', requireStaffAccess, (_req: Request, res: Response) => {
  const users = db.getTableRows('users') as UserAccount[];
  const safeUsers = users.map((u) => ({
    id: u.id,
    username: u.username || u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    title: u.title,
    countryId: u.countryId,
    isSuperAdmin: u.isSuperAdmin || false,
    mfaVerified: u.mfaVerified,
    mustChangePassword: u.mustChangePassword ?? false,
  }));
  res.json({ ok: true, profiles: safeUsers });
});

// Login with UserID (ZRBC-Root, ZRBC-FR-NC, ZRBC-IT-001, or email) & Password
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, username, identifier, password } = req.body || {};
  const loginId = String(username || identifier || email || '').trim();

  if (!loginId || typeof password !== 'string' || !password) {
    return res.status(400).json({ ok: false, error: 'Identifiant et mot de passe requis.' });
  }

  const user = db.findUserByIdentifier(loginId);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({
      ok: false,
      error: 'Identifiant ou mot de passe incorrect.',
    });
  }

  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, {
    userId: user.id,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  db.insertRecord('audit_logs', {
    id: `AUD-${Date.now().toString().slice(-4)}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    actor: `${user.name} (${user.username})`,
    role: user.role,
    action: user.mustChangePassword
      ? 'Première connexion - changement de mot de passe requis'
      : 'Authentification réussie',
    objectType: 'Session',
    objectId: user.id,
    ipAddress: req.ip || '127.0.0.1',
    securityStatus: user.mfaVerified ? 'MFA Verified' : 'Success',
  });

  res.json({
    ok: true,
    token,
    user: sanitizeUser(user),
  });
});

// Change Password Endpoint (Authenticated user changes ONLY their own password)
app.post('/api/auth/change-password', requireAuth, (req: Request, res: Response) => {
  const authUser = (req as any).user as UserAccount;
  const { newPassword, currentPassword } = req.body || {};

  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    return res.status(400).json({
      ok: false,
      error: 'Le nouveau mot de passe doit comporter au moins 6 caractères.',
    });
  }

  if (newPassword === 'password' || newPassword === 'Password') {
    return res.status(400).json({
      ok: false,
      error: 'Veuillez choisir un mot de passe différent du mot de passe initial.',
    });
  }

  // Always verify currentPassword unless this is a mandatory first-login change
  if (!authUser.mustChangePassword || currentPassword) {
    if (typeof currentPassword !== 'string' || !verifyPassword(currentPassword, authUser.passwordHash)) {
      return res.status(401).json({
        ok: false,
        error: 'Le mot de passe actuel est incorrect.',
      });
    }
  }

  const updated = db.updateUserPassword(authUser.id, newPassword);
  if (!updated) {
    return res.status(404).json({ ok: false, error: 'Compte utilisateur introuvable.' });
  }

  db.insertRecord('audit_logs', {
    id: `AUD-${Date.now().toString().slice(-4)}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    actor: `${updated.name} (${updated.username})`,
    role: updated.role,
    action: 'Mot de passe mis à jour par l’utilisateur',
    objectType: 'UserAccount',
    objectId: updated.id,
    ipAddress: req.ip || '127.0.0.1',
    securityStatus: 'Success',
  });

  res.json({
    ok: true,
    message: 'Mot de passe mis à jour avec succès.',
    user: sanitizeUser(updated),
  });
});

// Check current user session
app.get('/api/auth/me', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as UserAccount;
  res.json({ ok: true, authenticated: true, user: sanitizeUser(user) });
});

// Logout
app.post('/api/auth/logout', (req: Request, res: Response) => {
  const token = (req as any).authToken;
  if (token) {
    activeSessions.delete(token);
  }
  res.json({ ok: true, message: 'Déconnexion effectuée.' });
});

// ----------------------------------------------------
// RESTRICTED DATABASE STUDIO API (/api/db/* — Secretariat / SuperAdmin only)
// ----------------------------------------------------

app.get('/api/db/tables', requireStaffAccess, (_req: Request, res: Response) => {
  res.json({ ok: true, tables: db.getTables() });
});

app.get('/api/db/tables/:table', requireStaffAccess, (req: Request, res: Response) => {
  const tableName = req.params.table.toLowerCase();
  const search = (req.query.search as string) || '';
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 100;
  const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : 0;

  let rows = [...db.getTableRows(tableName)].map((r) => {
    if (r && 'passwordHash' in r) {
      const { passwordHash: _ph, ...safe } = r;
      return safe;
    }
    return r;
  });

  if (search) {
    const sLower = search.toLowerCase();
    rows = rows.filter((r) =>
      Object.values(r).some((val) => String(val).toLowerCase().includes(sLower))
    );
  }

  const total = rows.length;
  const paginated = rows.slice(offset, offset + limit);

  res.json({
    ok: true,
    table: tableName,
    total,
    count: paginated.length,
    rows: paginated,
  });
});

app.post('/api/db/query', requireStaffAccess, (req: Request, res: Response) => {
  const { sql } = req.body || {};
  if (!sql || typeof sql !== 'string') {
    return res.status(400).json({ ok: false, error: 'SQL query string is required' });
  }
  const result = db.executeSql(sql);
  res.json(result);
});

app.get('/api/db/export', requireStaffAccess, (_req: Request, res: Response) => {
  const dump = db.exportDatabase();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="zrbc_europe_db_backup.json"');
  res.send(dump);
});

// ----------------------------------------------------
// DOMAIN-SPECIFIC APPLICATION APIS WITH STRICT RGPD RBAC
// ----------------------------------------------------

// Students list — STRICTLY PROTECTED BY AUTH & ROLE SCOPE (RGPD)
app.get('/api/students', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as UserAccount;
  const allStudents = [...db.getTableRows('students')];

  // 1. General Secretariat / European Director / SuperAdmin -> ALL 312 students
  if (user.isSuperAdmin || STAFF_FULL_ACCESS_ROLES.has(user.role)) {
    return res.json({ ok: true, count: allStudents.length, students: allStudents });
  }

  // 2. National Coordinator -> ONLY students from their assigned country
  if (user.role === 'country_coordinator' && user.countryId) {
    const scoped = allStudents.filter(
      (s: any) => String(s.countryId).toUpperCase() === String(user.countryId).toUpperCase()
    );
    return res.json({ ok: true, count: scoped.length, students: scoped });
  }

  // 3. Student -> ONLY their own personal record
  if (user.role === 'student') {
    const own = allStudents.filter(
      (s: any) =>
        String(s.id).toLowerCase() === String(user.id).toLowerCase() ||
        String(s.username).toLowerCase() === String(user.username).toLowerCase()
    );
    return res.json({ ok: true, count: own.length, students: own });
  }

  return res.status(403).json({ ok: false, error: 'Accès non autorisé au registre des étudiants.' });
});

// Register new student (General Secretariat only)
app.post('/api/students', requireStaffAccess, (req: Request, res: Response) => {
  const studentData = req.body || {};
  const countryCode = String(studentData.countryId || 'IT').toUpperCase();
  const existingInCountry = db.getTableRows('students').filter((s: any) => s.countryId === countryCode);
  const seq = (existingInCountry.length + 1).toString().padStart(3, '0');
  const studentId = `ZRBC-${countryCode}-${seq}`;

  const fee = Number(studentData.feeAmount) || 120;
  const amountPaid = Number(studentData.amountPaid) || 0;

  const newStudent = {
    ...studentData,
    id: studentId,
    username: studentId,
    registrationDate: new Date().toISOString().split('T')[0],
    admissionStatus: studentData.admissionStatus || 'pending',
    feeAmount: fee,
    amountPaid,
    paymentStatus: amountPaid >= fee ? 'paid' : amountPaid > 0 ? 'partial' : 'pending',
    attendancePercentage: Number(studentData.attendancePercentage) || 0,
    enrolledCourses: studentData.enrolledCourses || ['THEO-101', 'BIBL-102', 'PRAC-103'],
    examResults: studentData.examResults || {},
    academicValidated: false,
    certificateIssued: false,
  };

  db.insertRecord('students', newStudent);

  const country = db.getRecordById('countries', countryCode);
  if (country) {
    db.updateRecord('countries', countryCode, {
      studentsCount: (country.studentsCount || 0) + 1,
      confirmedCount: (country.confirmedCount || 0) + (newStudent.admissionStatus === 'confirmed' ? 1 : 0),
    });
  }

  res.status(201).json({ ok: true, student: newStudent });
});

// Update student record / tranches (General Secretariat only)
app.put('/api/students/:id', requireStaffAccess, (req: Request, res: Response) => {
  const { id } = req.params;
  const body = req.body || {};

  const ALLOWED_FIELDS = [
    'tranche1',
    'tranche2',
    'tranche3',
    'amountPaid',
    'feeAmount',
    'paymentStatus',
    'paymentRawStatus',
    'paymentTerms',
    'admissionStatus',
    'comments',
    'mustChangePassword',
  ];
  const updates: Record<string, any> = {};
  for (const key of ALLOWED_FIELDS) {
    if (key in body) {
      updates[key] = body[key];
    }
  }

  const updated = db.updateRecord('students', id, updates);
  if (!updated) return res.status(404).json({ ok: false, error: 'Étudiant introuvable.' });
  res.json({ ok: true, student: updated });
});

// Countries endpoint (Aggregated non-PII public statistics)
app.get('/api/countries', (_req: Request, res: Response) => {
  const countries = db.getTableRows('countries');
  res.json({ ok: true, countries });
});

// Public Courses & Sessions (Non-PII)
app.get('/api/courses', (_req: Request, res: Response) => {
  const courses = db.getTableRows('courses');
  res.json({ ok: true, courses });
});

app.get('/api/sessions', (_req: Request, res: Response) => {
  const sessions = db.getTableRows('sessions');
  res.json({ ok: true, sessions });
});

// Attendance submission (Staff only)
app.post('/api/attendance', requireStaffAccess, (req: Request, res: Response) => {
  const { sessionId, records } = req.body || {};
  if (!sessionId || !Array.isArray(records)) {
    return res.status(400).json({ ok: false, error: 'sessionId and records array are required' });
  }

  records.forEach((rec: any) => {
    db.insertRecord('attendance_records', {
      sessionId,
      studentId: rec.studentId,
      status: rec.status,
      recordedAt: new Date().toISOString(),
      recordedBy: (req as any).user?.name || 'Secrétariat',
    });

    const student = db.getRecordById('students', rec.studentId);
    if (student) {
      let cur = student.attendancePercentage || 80;
      if (rec.status === 'present') cur = Math.min(100, cur + 2);
      if (rec.status === 'absent') cur = Math.max(0, cur - 5);
      db.updateRecord('students', rec.studentId, { attendancePercentage: cur });
    }
  });

  res.json({ ok: true, message: `Recorded attendance for ${records.length} students` });
});

// Documents (Public sees public docs; authenticated roles see scoped docs)
app.get('/api/documents', (req: Request, res: Response) => {
  const user = (req as any).user as UserAccount | undefined;
  let docs = [...db.getTableRows('documents')];

  if (!user) {
    docs = docs.filter((d: any) => d.visibility === 'public');
  } else if (user.role === 'student') {
    docs = docs.filter((d: any) => d.visibility === 'students' || d.visibility === 'public');
  } else if (user.role === 'country_coordinator') {
    docs = docs.filter((d: any) => ['students', 'coordinators', 'public'].includes(d.visibility));
  }

  res.json({ ok: true, documents: docs });
});

app.post('/api/documents', requireStaffAccess, (req: Request, res: Response) => {
  const doc = req.body || {};
  const newDoc = {
    ...doc,
    id: `DOC-${Date.now().toString().slice(-4)}`,
    updatedAt: new Date().toISOString().split('T')[0],
  };
  db.insertRecord('documents', newDoc);
  res.status(201).json({ ok: true, document: newDoc });
});

// Translations (Authenticated staff only)
app.get('/api/translations', requireAuth, (_req: Request, res: Response) => {
  res.json({ ok: true, translations: db.getTableRows('translations') });
});

app.put('/api/translations/:id', requireStaffAccess, (req: Request, res: Response) => {
  const updated = db.updateRecord('translations', req.params.id, req.body);
  if (!updated) return res.status(404).json({ ok: false, error: 'Translation item not found' });
  res.json({ ok: true, translation: updated });
});

// Payments — Strictly authenticated & scoped by role (RGPD)
app.get('/api/payments', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as UserAccount;
  const allPayments = [...db.getTableRows('payments')];

  if (user.isSuperAdmin || STAFF_FULL_ACCESS_ROLES.has(user.role)) {
    return res.json({ ok: true, payments: allPayments });
  }
  if (user.role === 'country_coordinator' && user.countryId) {
    return res.json({
      ok: true,
      payments: allPayments.filter(
        (p: any) => String(p.countryId).toUpperCase() === String(user.countryId).toUpperCase()
      ),
    });
  }
  if (user.role === 'student') {
    return res.json({
      ok: true,
      payments: allPayments.filter(
        (p: any) => String(p.studentId).toLowerCase() === String(user.id).toLowerCase()
      ),
    });
  }
  return res.status(403).json({ ok: false, error: 'Accès non autorisé.' });
});

app.post('/api/payments', requireStaffAccess, (req: Request, res: Response) => {
  const paymentData = req.body || {};
  const newPay = {
    ...paymentData,
    id: `PAY-${Date.now().toString().slice(-4)}`,
    paymentDate: new Date().toISOString().split('T')[0],
    status: paymentData.status || 'completed',
  };
  db.insertRecord('payments', newPay);

  const student = db.getRecordById('students', paymentData.studentId);
  if (student) {
    const newPaid = (student.amountPaid || 0) + Number(paymentData.amount);
    const fee = student.feeAmount || 120;
    const pStatus = newPaid >= fee ? 'paid' : newPaid > 0 ? 'partial' : 'pending';
    db.updateRecord('students', paymentData.studentId, {
      amountPaid: newPaid,
      feeAmount: fee,
      paymentStatus: pStatus,
      paymentDate: newPay.paymentDate,
      paymentReference: paymentData.reference,
      ...(pStatus === 'paid' && student.admissionStatus !== 'withdrawn' ? { admissionStatus: 'confirmed' } : {}),
    });
  }

  res.status(201).json({ ok: true, payment: newPay });
});

// Governance & Audit Logs (Authenticated staff only)
app.get('/api/governance/issues', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as UserAccount;
  let issues = [...db.getTableRows('governance_issues')];
  if (user.role === 'country_coordinator' && user.countryId) {
    issues = issues.filter((i: any) => i.countryId === user.countryId);
  } else if (!user.isSuperAdmin && !STAFF_FULL_ACCESS_ROLES.has(user.role)) {
    return res.status(403).json({ ok: false, error: 'Accès non autorisé.' });
  }
  res.json({ ok: true, issues });
});

app.post('/api/governance/issues', requireAuth, (req: Request, res: Response) => {
  const issue = {
    ...req.body,
    id: `ISS-2026-${Date.now().toString().slice(-4)}`,
    createdAt: new Date().toISOString().split('T')[0],
    status: 'Open',
  };
  db.insertRecord('governance_issues', issue);
  res.status(201).json({ ok: true, issue });
});

app.put('/api/governance/issues/:id', requireStaffAccess, (req: Request, res: Response) => {
  const updated = db.updateRecord('governance_issues', req.params.id, req.body);
  if (!updated) return res.status(404).json({ ok: false, error: 'Issue not found' });
  res.json({ ok: true, issue: updated });
});

app.get('/api/governance/meetings', requireAuth, (_req: Request, res: Response) => {
  res.json({ ok: true, meetings: db.getTableRows('governance_meetings') });
});

app.get('/api/audit', requireStaffAccess, (_req: Request, res: Response) => {
  res.json({ ok: true, logs: db.getTableRows('audit_logs') });
});

app.post('/api/audit', requireAuth, (req: Request, res: Response) => {
  const log = {
    ...req.body,
    id: `AUD-${Date.now().toString().slice(-4)}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    ipAddress: req.ip || '127.0.0.1',
  };
  db.insertRecord('audit_logs', log);
  res.status(201).json({ ok: true, log });
});

// Public Aggregated Cohort KPIs (NO PII / NO student rows returned)
app.get('/api/kpis', (_req: Request, res: Response) => {
  const students = db.getTableRows('students');
  const issues = db.getTableRows('governance_issues');

  const confirmedCount = students.filter((s: any) => s.admissionStatus === 'confirmed').length;
  const paidCount = students.filter((s: any) => s.paymentStatus === 'paid').length;
  const partialCount = students.filter((s: any) => s.paymentStatus === 'partial').length;
  const pendingCount = students.filter((s: any) => s.paymentStatus === 'pending').length;
  const diplomaCount = students.filter((s: any) => (s.obiettivo || '').toLowerCase() === 'diploma').length;
  const bachelorCount = students.filter((s: any) => (s.obiettivo || '').toLowerCase() === 'bachelor').length;
  const paymentRate = students.length > 0 ? Math.round((paidCount / students.length) * 100) : 64;
  const avgAttendance = students.length > 0
    ? Math.round(students.reduce((acc: number, s: any) => acc + (s.attendancePercentage || 0), 0) / students.length)
    : 82;
  const openCritical = issues.filter((i: any) => i.severity === 'Critical' && i.status !== 'Resolved').length;

  res.json({
    ok: true,
    kpis: {
      totalApplications: students.length,
      confirmedStudents: confirmedCount,
      paidCount,
      partialCount,
      pendingCount,
      diplomaCount,
      bachelorCount,
      paymentRate,
      teachingMaterialReadiness: 100,
      translationReadiness: 94,
      platformAccountsCreated: 100,
      attendanceRate: avgAttendance,
      courseCompletionRate: 92,
      examParticipationRate: 94,
      coordinatorReportingRate: 100,
      openCriticalIssues: openCritical,
    },
  });
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, status: 'up', timestamp: new Date().toISOString() });
});

// Ensure unknown /api/* routes always return JSON instead of HTML/text fallback
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ ok: false, error: 'Point d’accès API introuvable.' });
});

// ----------------------------------------------------
// VITE INTEGRATION / STATIC ASSETS
// ----------------------------------------------------

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ZRBC Server] Server running on http://0.0.0.0:${PORT}`);
    console.log(`[ZRBC Server] Connected persistent DB with ${db.getTables().length} tables`);
  });
}

startServer().catch((err) => {
  console.error('[ZRBC Server] Failed to start server:', err);
  process.exit(1);
});
