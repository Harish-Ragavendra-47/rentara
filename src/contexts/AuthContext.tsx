import React, { createContext, useContext, useMemo, useState } from 'react';
import { Membership, Organization, User, UserRole } from '../types';
import {
  ADMIN_DEMO_ACCOUNT,
  DEMO_ACCOUNTS,
  INITIAL_MEMBERSHIPS,
  INITIAL_ORGANIZATIONS,
  INITIAL_USERS,
} from '../data/mockData';
import { setAppLanguage } from '../i18n';

interface SessionState {
  userId: string;
  membershipId: string;
  orgId: string;
  role: UserRole;
  isDemoSession: true;
}

interface AuthContextValue {
  session: SessionState | null;
  currentUser: User | null;
  currentMembership: Membership | null;
  currentOrganization: Organization | null;
  isAuthenticated: boolean;
  loginAsDemo: (role: UserRole, emailOrPhone?: string) => { ok: boolean; redirectTo: string; error?: string };
  registerSession: (user: User, membership: Membership, org: Organization) => void;
  logout: () => void;
  updateCurrentUser: (patch: Partial<User>) => void;
  allUsers: User[];
  allMemberships: Membership[];
  allOrganizations: Organization[];
  setAllUsers: React.Dispatch<React.SetStateAction<User[]>>;
  setAllMemberships: React.Dispatch<React.SetStateAction<Membership[]>>;
  setAllOrganizations: React.Dispatch<React.SetStateAction<Organization[]>>;
}

const SESSION_KEY = 'rentara_demo_session_v1';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadInitialSession(): SessionState | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionState;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<SessionState | null>(() => loadInitialSession());
  const [allUsers, setAllUsers] = useState<User[]>(INITIAL_USERS);
  const [allMemberships, setAllMemberships] = useState<Membership[]>(INITIAL_MEMBERSHIPS);
  const [allOrganizations, setAllOrganizations] = useState<Organization[]>(INITIAL_ORGANIZATIONS);

  const currentUser = useMemo(() => {
    if (!session) return null;
    return allUsers.find((u) => u.id === session.userId) ?? null;
  }, [session, allUsers]);

  const currentMembership = useMemo(() => {
    if (!session) return null;
    return (
      allMemberships.find((m) => m.id === session.membershipId && m.status === 'active') ?? null
    );
  }, [session, allMemberships]);

  const currentOrganization = useMemo(() => {
    if (!session || session.orgId === 'platform') return null;
    return allOrganizations.find((o) => o.id === session.orgId) ?? null;
  }, [session, allOrganizations]);

  const persistSession = (next: SessionState | null) => {
    setSession(next);
    try {
      if (next) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  };

  const loginAsDemo = (role: UserRole, emailOrPhone?: string) => {
    const trimmed = (emailOrPhone || '').trim().toLowerCase();

    // Try matching an existing user first if identifier supplied
    if (trimmed) {
      const matchedUser = allUsers.find(
        (u) =>
          u.email.toLowerCase() === trimmed ||
          u.phone.replace(/\s+/g, '').toLowerCase() === trimmed.replace(/\s+/g, '')
      );
      if (matchedUser) {
        if (!matchedUser.isActive) {
          return { ok: false, redirectTo: '/login', error: 'This account has been deactivated.' };
        }
        const membership = allMemberships.find(
          (m) => m.userId === matchedUser.id && m.status === 'active'
        );
        if (membership) {
          if (membership.role === 'admin' && role !== 'admin') {
            return {
              ok: false,
              redirectTo: '/admin/login',
              error: 'Administrators must sign in through the secure Admin Login route.',
            };
          }
          const next: SessionState = {
            userId: matchedUser.id,
            membershipId: membership.id,
            orgId: membership.orgId,
            role: membership.role,
            isDemoSession: true,
          };
          persistSession(next);
          return { ok: true, redirectTo: `/${membership.role}/dashboard` };
        }
      }
    }

    // Fallback to sample demo account for requested role
    const sample =
      role === 'admin'
        ? ADMIN_DEMO_ACCOUNT
        : DEMO_ACCOUNTS.find((a) => a.role === role) ?? DEMO_ACCOUNTS[0];

    const mem = allMemberships.find((m) => m.id === sample.membershipId);
    if (!mem || mem.status !== 'active') {
      return {
        ok: false,
        redirectTo: '/login',
        error: 'Access revoked or inactive membership. Contact your organisation owner.',
      };
    }

    const next: SessionState = {
      userId: sample.userId,
      membershipId: sample.membershipId,
      orgId: sample.orgId,
      role: sample.role,
      isDemoSession: true,
    };
    persistSession(next);
    return { ok: true, redirectTo: `/${sample.role}/dashboard` };
  };

  const registerSession = (user: User, membership: Membership, org: Organization) => {
    setAllUsers((prev) => (prev.some((u) => u.id === user.id) ? prev : [...prev, user]));
    setAllOrganizations((prev) => (prev.some((o) => o.id === org.id) ? prev : [...prev, org]));
    setAllMemberships((prev) => [...prev, membership]);
    setAppLanguage(user.language);
    persistSession({
      userId: user.id,
      membershipId: membership.id,
      orgId: org.id,
      role: membership.role,
      isDemoSession: true,
    });
  };

  const logout = () => {
    persistSession(null);
  };

  const updateCurrentUser = (patch: Partial<User>) => {
    if (!session) return;
    setAllUsers((prev) =>
      prev.map((u) => (u.id === session.userId ? { ...u, ...patch } : u))
    );
  };

  const isAuthenticated = Boolean(session && currentUser && currentMembership);

  return (
    <AuthContext.Provider
      value={{
        session,
        currentUser,
        currentMembership,
        currentOrganization,
        isAuthenticated,
        loginAsDemo,
        registerSession,
        logout,
        updateCurrentUser,
        allUsers,
        allMemberships,
        allOrganizations,
        setAllUsers,
        setAllMemberships,
        setAllOrganizations,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
