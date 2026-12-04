import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  LanguageCode,
  UserRole,
  Student,
  CountryData,
  Course,
  Session,
  DocumentItem,
  PaymentRecord,
} from '../types';
import {
  INITIAL_COUNTRIES,
  INITIAL_COURSES,
  INITIAL_DOCUMENTS,
  INITIAL_SESSIONS,
  DEFAULT_ZOOM_CONFIG,
} from '../data/mockData';
import { PUBLIC_COHORT_STATS } from '../data/countriesData';
import { UI_TRANSLATIONS } from '../data/translations';
import { api, setAuthToken } from '../services/api';

export interface AppUser {
  id: string;
  username?: string;
  email: string;
  name: string;
  role: UserRole;
  title: string;
  countryId?: string;
  isSuperAdmin?: boolean;
  mfaVerified?: boolean;
  mustChangePassword?: boolean;
}

export interface ZoomConfig {
  meetingUrl: string;
  meetingId: string;
  passcode: string;
  saturdayMeetingUrl: string;
  saturdayMeetingId: string;
  driveUrl: string;
  recordingsDriveUrl: string;
}

export interface CohortStats {
  totalApplications: number;
  confirmedStudents: number;
  paidCount: number;
  partialCount: number;
  pendingCount: number;
  diplomaCount: number;
  bachelorCount: number;
  paymentRate: number;
}

interface AppContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;

  // Auth State
  currentUser: AppUser | null;
  setCurrentUser: (user: AppUser | null) => void;
  isAuthenticated: boolean;
  logout: () => void;
  isChangePasswordOpen: boolean;
  setIsChangePasswordOpen: (open: boolean) => void;

  // Data State (RGPD-Scoped: empty when unauthenticated)
  students: Student[];
  allStudents: Student[];
  countries: CountryData[];
  courses: Course[];
  sessions: Session[];
  documents: DocumentItem[];
  payments: PaymentRecord[];

  // Aggregated Public Metrics (Zero PII)
  totalCohortCount: number;
  cohortKpis: CohortStats;

  // Zoom & Materials Config
  zoomConfig: ZoomConfig;
  updateZoomConfig: (config: Partial<ZoomConfig>) => void;

  // Translation Helper
  t: (key: string) => string;

  // Mutators
  updateStudent: (id: string, updates: Partial<Student>) => void;
  updateStudentTranches: (
    id: string,
    tranche1: boolean,
    tranche2: boolean,
    tranche3: boolean,
    terms?: string,
    customAmountPaid?: number
  ) => void;
  refreshBackendData: (activeUser?: AppUser | null) => Promise<void>;
  changePassword: (newPassword: string, currentPassword?: string) => Promise<boolean>;
}

const DEFAULT_COHORT_KPIS: CohortStats = {
  totalApplications: PUBLIC_COHORT_STATS.total,
  confirmedStudents: PUBLIC_COHORT_STATS.confirmed,
  paidCount: PUBLIC_COHORT_STATS.paid,
  partialCount: PUBLIC_COHORT_STATS.partial,
  pendingCount: PUBLIC_COHORT_STATS.pending,
  diplomaCount: 185,
  bachelorCount: 74,
  paymentRate: 64,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('zrbc_lang');
    return (saved as LanguageCode) || 'fr';
  });

  const [currentRole, setCurrentRoleState] = useState<UserRole>('student');
  // Never store auth tokens or user PII sessions in localStorage
  const [currentUser, setCurrentUserState] = useState<AppUser | null>(null);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  // Student & payment arrays stay empty until authenticated (RGPD)
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [countries, setCountries] = useState<CountryData[]>(INITIAL_COUNTRIES);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [sessions, setSessions] = useState<Session[]>(INITIAL_SESSIONS);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [cohortKpis, setCohortKpis] = useState<CohortStats>(DEFAULT_COHORT_KPIS);

  // Zoom & Google Drive Shared Links configuration
  const [zoomConfig, setZoomConfig] = useState<ZoomConfig>(() => {
    const saved = localStorage.getItem('zrbc_zoom_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (
          !parsed.meetingUrl ||
          parsed.meetingUrl.includes('92837482910') ||
          !parsed.saturdayMeetingUrl ||
          !parsed.recordingsDriveUrl
        ) {
          localStorage.setItem('zrbc_zoom_config', JSON.stringify(DEFAULT_ZOOM_CONFIG));
          return DEFAULT_ZOOM_CONFIG;
        }
        return { ...DEFAULT_ZOOM_CONFIG, ...parsed };
      } catch {
        return DEFAULT_ZOOM_CONFIG;
      }
    }
    return DEFAULT_ZOOM_CONFIG;
  });

  const updateZoomConfig = (config: Partial<ZoomConfig>) => {
    setZoomConfig((prev) => {
      const updated = { ...prev, ...config };
      localStorage.setItem('zrbc_zoom_config', JSON.stringify(updated));
      return updated;
    });
  };

  const refreshBackendData = useCallback(async (activeUser?: AppUser | null) => {
    const effectiveUser = activeUser !== undefined ? activeUser : currentUser;
    try {
      const [countriesRes, coursesRes, sessionsRes, docsRes, kpisRes] =
        await Promise.allSettled([
          api.countries.getAll(),
          api.courses.getAll(),
          api.sessions.getAll(),
          api.documents.getAll({}),
          api.kpis.get(),
        ]);

      if (countriesRes.status === 'fulfilled' && countriesRes.value.countries) {
        setCountries(countriesRes.value.countries);
      }
      if (coursesRes.status === 'fulfilled' && coursesRes.value.courses) {
        setCourses(coursesRes.value.courses);
      }
      if (sessionsRes.status === 'fulfilled' && sessionsRes.value.sessions) {
        setSessions(sessionsRes.value.sessions);
      }
      if (docsRes.status === 'fulfilled' && docsRes.value.documents) {
        setDocuments(docsRes.value.documents);
      }
      if (kpisRes.status === 'fulfilled' && kpisRes.value.kpis) {
        const k = kpisRes.value.kpis;
        setCohortKpis({
          totalApplications: k.totalApplications ?? PUBLIC_COHORT_STATS.total,
          confirmedStudents: k.confirmedStudents ?? PUBLIC_COHORT_STATS.confirmed,
          paidCount: k.paidCount ?? PUBLIC_COHORT_STATS.paid,
          partialCount: k.partialCount ?? PUBLIC_COHORT_STATS.partial,
          pendingCount: k.pendingCount ?? PUBLIC_COHORT_STATS.pending,
          diplomaCount: k.diplomaCount ?? 185,
          bachelorCount: k.bachelorCount ?? 74,
          paymentRate: k.paymentRate ?? 64,
        });
      }

      if (effectiveUser) {
        const [studentsRes, paymentsRes] = await Promise.allSettled([
          api.students.getAll({}),
          api.payments.getAll({}),
        ]);
        if (studentsRes.status === 'fulfilled' && studentsRes.value.students) {
          setAllStudents(studentsRes.value.students);
        }
        if (paymentsRes.status === 'fulfilled' && paymentsRes.value.payments) {
          setPayments(paymentsRes.value.payments);
        }
      } else {
        setAllStudents([]);
        setPayments([]);
      }
    } catch (err) {
      console.warn('[AppContext] Error syncing backend data:', err);
    }
  }, [currentUser]);

  useEffect(() => {
    // Clear any legacy localStorage session keys from older builds
    localStorage.removeItem('zrbc_user');
    localStorage.removeItem('zrbc_auth_token');
    refreshBackendData(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalCohortCount =
    countries.reduce((sum, c) => sum + (c.studentsCount || 0), 0) ||
    cohortKpis.totalApplications ||
    PUBLIC_COHORT_STATS.total;

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('zrbc_lang', lang);
  };

  const setCurrentRole = (role: UserRole) => {
    setCurrentRoleState(role);
  };

  const setCurrentUser = (user: AppUser | null) => {
    setCurrentUserState(user);
    if (user) {
      setCurrentRoleState(user.role);
    } else {
      setCurrentRoleState('student');
      setAllStudents([]);
      setPayments([]);
      setAuthToken(null);
    }
  };

  const logout = () => {
    api.auth.logout().catch(() => {});
    setCurrentUser(null);
  };

  const t = (key: string): string => {
    const langDict = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.fr;
    return langDict[key] || UI_TRANSLATIONS.fr[key] || key;
  };

  const updateStudent = async (id: string, updates: Partial<Student>) => {
    setAllStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
    try {
      await api.students.update(id, updates);
    } catch (err) {
      console.error('[AppContext] Failed updating student on server:', err);
    }
  };

  const updateStudentTranches = async (
    id: string,
    tranche1: boolean,
    tranche2: boolean,
    tranche3: boolean,
    terms?: string,
    customAmountPaid?: number
  ) => {
    const student = allStudents.find((s) => s.id === id);
    if (!student) return;

    const defaultAmount =
      (tranche1 ? 40 : 0) + (tranche2 ? 40 : 0) + (tranche3 ? 40 : 0);
    const amountPaid =
      customAmountPaid !== undefined && !Number.isNaN(customAmountPaid)
        ? Math.max(0, customAmountPaid)
        : defaultAmount;

    const fee = student.feeAmount || 120;
    const paymentStatus: 'paid' | 'partial' | 'pending' =
      amountPaid >= fee ? 'paid' : amountPaid > 0 ? 'partial' : 'pending';

    const paymentRawStatus =
      paymentStatus === 'paid'
        ? 'Yes'
        : tranche1 && tranche2
        ? '2 rate'
        : tranche1 || tranche2 || tranche3 || amountPaid > 0
        ? 'Prima rata'
        : '';

    const updates: Partial<Student> = {
      tranche1,
      tranche2,
      tranche3,
      feeAmount: fee,
      amountPaid,
      paymentStatus,
      paymentRawStatus,
      paymentTerms: terms !== undefined ? terms : student.paymentTerms,
      ...(paymentStatus === 'paid' && student.admissionStatus !== 'withdrawn'
        ? { admissionStatus: 'confirmed' as const }
        : {}),
    };

    updateStudent(id, updates);
  };

  const changePassword = async (newPassword: string, currentPassword?: string): Promise<boolean> => {
    if (!currentUser) return false;
    const res = await api.auth.changePassword(currentUser.id, newPassword, currentPassword);
    if (res.ok) {
      setCurrentUserState((prev) =>
        prev ? { ...prev, mustChangePassword: false } : null
      );
      return true;
    }
    return false;
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        currentRole,
        setCurrentRole,
        currentUser,
        setCurrentUser,
        isAuthenticated: !!currentUser,
        logout,
        isChangePasswordOpen,
        setIsChangePasswordOpen,
        students: allStudents,
        allStudents,
        countries,
        courses,
        sessions,
        documents,
        payments,
        totalCohortCount,
        cohortKpis,
        zoomConfig,
        updateZoomConfig,
        t,
        updateStudent,
        updateStudentTranches,
        refreshBackendData,
        changePassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
