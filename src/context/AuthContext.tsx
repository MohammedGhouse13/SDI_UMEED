import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_USERS } from '@/data/demoSeed';
import type { AppRole, UserProfile } from '@/types/domain';

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isDemoMode: boolean;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string; redirectTo?: string }>;
  loginDemoAs: (role: AppRole) => void;
  logout: () => Promise<void>;
  registerStudent: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    requestedRole: 'student' | 'parent';
    branchId: string;
    institutionName: string;
    gradeOrYear: string;
    guardianName?: string;
    guardianPhone?: string;
  }) => Promise<{ ok: boolean; error?: string; pending?: boolean }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const DEMO_USER_STORAGE_KEY = 'sdi_ummeed_demo_user';

export function getPortalPathForRole(role: AppRole): string {
  switch (role) {
    case 'super_admin':
      return '/portal/super-admin';
    case 'admin':
      return '/portal/admin';
    case 'professor':
      return '/portal/professor';
    case 'mentor':
      return '/portal/mentor';
    case 'student':
      return '/portal/student';
    case 'parent':
      return '/portal/parent';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const isDemoMode = !isSupabaseConfigured;

  useEffect(() => {
    let mounted = true;

    async function hydrate() {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          const sessionUser = data.session?.user;
          if (sessionUser && mounted) {
            const { data: profileRow } = await supabase
              .from('profiles')
              .select('id, full_name, email, phone, status, branch_id, preferred_language')
              .eq('id', sessionUser.id)
              .maybeSingle();

            const { data: roleRow } = await supabase
              .from('user_roles')
              .select('role')
              .eq('user_id', sessionUser.id)
              .limit(1)
              .maybeSingle();

            if (profileRow) {
              setUser({
                id: profileRow.id,
                fullName: profileRow.full_name,
                email: profileRow.email,
                phone: profileRow.phone ?? undefined,
                role: (roleRow?.role as AppRole) ?? 'student',
                status: profileRow.status,
                branchId: profileRow.branch_id ?? 'br-hyd-main',
                branchName: 'Hyderabad Branch',
                preferredLanguage: profileRow.preferred_language ?? 'en',
              });
            }
          }
        } catch {
          // Do not log sensitive auth errors to browser console in production
        } finally {
          if (mounted) setIsLoading(false);
        }
      } else {
        try {
          const raw = localStorage.getItem(DEMO_USER_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as UserProfile;
            if (parsed && parsed.role) {
              setUser(parsed);
            }
          }
        } catch {
          localStorage.removeItem(DEMO_USER_STORAGE_KEY);
        }
        if (mounted) setIsLoading(false);
      }
    }

    void hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isDemoMode,
      async loginWithEmail(email, password) {
        if (isSupabaseConfigured && supabase) {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (error || !data.user) {
            return { ok: false, error: 'Invalid email or password. Please verify your credentials.' };
          }
          const { data: profileRow } = await supabase
            .from('profiles')
            .select('id, full_name, email, phone, status, branch_id, preferred_language')
            .eq('id', data.user.id)
            .maybeSingle();

          const { data: roleRow } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', data.user.id)
            .limit(1)
            .maybeSingle();

          const role = (roleRow?.role as AppRole) ?? 'student';
          const status = profileRow?.status ?? 'pending_approval';
          if (status === 'pending_approval') {
            return { ok: true, redirectTo: '/pending-approval' };
          }
          const profile: UserProfile = {
            id: data.user.id,
            fullName: profileRow?.full_name ?? email.split('@')[0],
            email,
            phone: profileRow?.phone ?? undefined,
            role,
            status,
            branchId: profileRow?.branch_id ?? 'br-hyd-main',
            branchName: 'SDI Hyderabad Branch',
            preferredLanguage: profileRow?.preferred_language ?? 'en',
          };
          setUser(profile);
          return { ok: true, redirectTo: getPortalPathForRole(role) };
        }

        // Clearly labelled Local Demo Mode fallback
        const match = Object.values(DEMO_USERS).find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase()
        );
        if (match) {
          setUser(match);
          localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(match));
          return { ok: true, redirectTo: getPortalPathForRole(match.role) };
        }
        return {
          ok: false,
          error:
            'In Local Demo Mode, use one of the quick role sign-in buttons below (or configure Supabase credentials in .env.local for live auth).',
        };
      },

      loginDemoAs(role) {
        const profile = DEMO_USERS[role];
        setUser(profile);
        localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(profile));
      },

      async logout() {
        if (isSupabaseConfigured && supabase) {
          await supabase.auth.signOut();
        }
        setUser(null);
        localStorage.removeItem(DEMO_USER_STORAGE_KEY);
      },

      async registerStudent(payload) {
        if (isSupabaseConfigured && supabase) {
          const { data, error } = await supabase.auth.signUp({
            email: payload.email,
            password: payload.password,
            options: {
              data: {
                full_name: payload.fullName,
                // NOTE: Never trust client role metadata for authorization;
                // actual role is granted server-side via approve_registration_request RPC.
              },
            },
          });
          if (error || !data.user) {
            return { ok: false, error: error?.message ?? 'Unable to submit registration.' };
          }
          const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            payload.branchId
          );
          const resolvedBranchId = isUuid
            ? payload.branchId
            : '22222222-2222-2222-2222-222222222222';

          // Ensure profile exists even if auth trigger didn't run
          await supabase.from('profiles').upsert(
            {
              id: data.user.id,
              full_name: payload.fullName,
              email: payload.email,
              phone: payload.phone,
              branch_id: resolvedBranchId,
              status: 'pending',
            },
            { onConflict: 'id' }
          );

          const { error: reqError } = await supabase.from('registration_requests').insert({
            user_id: data.user.id,
            requested_role: payload.requestedRole,
            branch_id: resolvedBranchId,
            institution_name: payload.institutionName,
            grade_or_year: payload.gradeOrYear,
            guardian_name: payload.guardianName,
            guardian_phone: payload.guardianPhone,
          });
          if (reqError) {
            return { ok: false, error: `Registration saved, but queue error: ${reqError.message}` };
          }
          return { ok: true, pending: true };
        }

        // Demo mode: always succeeds into pending approval state
        return { ok: true, pending: true };
      },

      async requestPasswordReset(email) {
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
          });
          if (error) return { ok: false, error: error.message };
          return { ok: true };
        }
        return { ok: true };
      },

      async updatePassword(newPassword) {
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.auth.updateUser({ password: newPassword });
          if (error) return { ok: false, error: error.message };
          return { ok: true };
        }
        return { ok: true };
      },
    }),
    [user, isLoading, isDemoMode]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
