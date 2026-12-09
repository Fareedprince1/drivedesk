import React, { createContext, useContext, useState, useEffect } from 'react';
import type { UserRole, UserProfile } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { db } from '../lib/storage';

export interface AuthResponse {
  success: boolean;
  error?: string;
  message?: string;
  requiresEmailConfirmation?: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  signup: (
    email: string,
    password: string,
    fullName: string,
    role?: UserRole,
    adminEmail?: string
  ) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  loginAsDemo: (role: UserRole) => void;
  allowDemoMode: boolean;
  isSupabaseConnected: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'gem_auth_user';
const ALLOW_DEMO_MODE =
  !isSupabaseConfigured ||
  import.meta.env.DEV ||
  import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    // Only restore cached profile synchronously in local demo mode;
    // when Supabase Cloud Auth is active, require a verified session from getSession().
    if (isSupabaseConfigured) return null;
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return null;
  });
  const [loading, setLoading] = useState<boolean>(true);

  // Helper to fetch or initialize the user's role and link to school admin
  const resolveUserRole = async (
    userId: string,
    userEmail: string,
    requestedRole: UserRole = 'staff',
    adminEmailFromMeta?: string
  ): Promise<{ role: UserRole; schoolAdminId: string; adminEmail?: string }> => {
    if (!supabase) {
      return {
        role: requestedRole,
        schoolAdminId: userId,
        adminEmail: adminEmailFromMeta || userEmail,
      };
    }

    try {
      // 1. Check existing record in user_roles
      const { data: roleRow } = await supabase
        .from('user_roles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (roleRow?.role) {
        return {
          role: roleRow.role as UserRole,
          schoolAdminId: roleRow.school_admin_id || (roleRow.role === 'admin' ? userId : userId),
          adminEmail: roleRow.admin_email || userEmail,
        };
      }

      // 2. If no role row exists, determine schoolAdminId
      let schoolAdminId = userId;
      const targetAdminEmail = adminEmailFromMeta
        ? adminEmailFromMeta.trim().toLowerCase()
        : userEmail.toLowerCase();

      if (requestedRole === 'staff' && targetAdminEmail) {
        // Try looking up the admin's user_id from user_roles
        const { data: adminRow } = await supabase
          .from('user_roles')
          .select('user_id, email')
          .ilike('email', targetAdminEmail)
          .eq('role', 'admin')
          .maybeSingle();

        if (adminRow?.user_id) {
          schoolAdminId = adminRow.user_id;
        }
      }

      // 3. Insert or update user_roles row only with server-safe role assignment
      // Note: DB triggers & RLS prevent self-escalation; default fallback is always 'staff'.
      const safeRole: UserRole = requestedRole === 'admin' ? 'staff' : requestedRole;
      try {
        const payload: any = {
          user_id: userId,
          role: safeRole,
          school_admin_id: schoolAdminId,
          email: userEmail.toLowerCase(),
          admin_email: targetAdminEmail,
        };
        await supabase.from('user_roles').upsert([payload]);
      } catch (e) {
        console.warn('Upsert user_roles warning:', e);
      }

      // Re-fetch authoritative role from DB in case first-user bootstrap trigger assigned 'admin'
      const { data: confirmedRow } = await supabase
        .from('user_roles')
        .select('role, school_admin_id, admin_email')
        .eq('user_id', userId)
        .maybeSingle();

      return {
        role: (confirmedRow?.role as UserRole) || safeRole,
        schoolAdminId: confirmedRow?.school_admin_id || schoolAdminId,
        adminEmail: confirmedRow?.admin_email || targetAdminEmail,
      };
    } catch (err) {
      console.error('Error resolving role:', err);
      return {
        role: requestedRole,
        schoolAdminId: userId,
        adminEmail: userEmail,
      };
    }
  };

  // Sync session on mount and listen to auth changes
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      if (!isSupabaseConfigured || !supabase) {
        if (mounted) setLoading(false);
        return;
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
          const userMeta = session.user.user_metadata || {};
          const { role: assignedRole, schoolAdminId, adminEmail } = await resolveUserRole(
            session.user.id,
            session.user.email || '',
            (userMeta.role as UserRole) || 'staff',
            userMeta.admin_email as string | undefined
          );

          if (mounted) {
            const profile: UserProfile = {
              id: session.user.id,
              email: session.user.email || '',
              name: userMeta.full_name || session.user.email?.split('@')[0] || 'User',
              role: assignedRole,
              schoolAdminId,
              adminEmail,
            };
            db.setActiveUser(session.user.id, schoolAdminId);
            setUser(profile);
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
            await db.syncFromCloud();
          }
        } else {
          if (mounted) {
            db.setActiveUser(null, null);
            setUser(null);
            localStorage.removeItem(AUTH_STORAGE_KEY);
          }
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initializeAuth();

    // Listen to Supabase Auth state changes
    const { data: authListener } = supabase?.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const userMeta = session.user.user_metadata || {};
          const { role: assignedRole, schoolAdminId, adminEmail } = await resolveUserRole(
            session.user.id,
            session.user.email || '',
            (userMeta.role as UserRole) || 'staff',
            userMeta.admin_email as string | undefined
          );

          const profile: UserProfile = {
            id: session.user.id,
            email: session.user.email || '',
            name: userMeta.full_name || session.user.email?.split('@')[0] || 'User',
            role: assignedRole,
            schoolAdminId,
            adminEmail,
          };
          db.setActiveUser(session.user.id, schoolAdminId);
          setUser(profile);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
        } else if (event === 'SIGNED_OUT') {
          db.setActiveUser(null, null);
          db.clearLocalOperationalCache();
          setUser(null);
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      }
    ) || { data: { subscription: { unsubscribe: () => {} } } };

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const role: UserRole = user?.role || 'staff';
  const isAuthenticated = Boolean(user);
  const isAdmin = role === 'admin';
  const isStaff = role === 'staff';

  // Real Sign In with Supabase Auth
  const login = async (email: string, password: string): Promise<AuthResponse> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Supabase credentials are not configured in .env file.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          return {
            success: false,
            requiresEmailConfirmation: true,
            error: 'Email address is not confirmed yet. Please verify your email inbox or auto-confirm the user in Supabase.',
          };
        }
        return { success: false, error: error.message };
      }

      if (data.user) {
        const userMeta = data.user.user_metadata || {};
        const { role: assignedRole, schoolAdminId, adminEmail } = await resolveUserRole(
          data.user.id,
          data.user.email || email,
          (userMeta.role as UserRole) || 'staff',
          userMeta.admin_email as string | undefined
        );

        const profile: UserProfile = {
          id: data.user.id,
          email: data.user.email || email,
          name: userMeta.full_name || email.split('@')[0],
          role: assignedRole,
          schoolAdminId,
          adminEmail,
        };

        db.setActiveUser(data.user.id, schoolAdminId);
        setUser(profile);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
        db.logActivity('INSERT', 'user_roles', profile.id, `User signed in as ${assignedRole.toUpperCase()}`);
        await db.syncFromCloud();
        return { success: true };
      }

      return { success: false, error: 'Sign in failed' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Authentication error' };
    }
  };

  // Real Sign Up with Supabase Auth (Supports Admin & Staff linking)
  const signup = async (
    email: string,
    password: string,
    fullName: string,
    requestedRole: UserRole = 'admin',
    adminEmail?: string
  ): Promise<AuthResponse> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Supabase credentials are not configured in .env file.',
      };
    }

    try {
      const trimmedAdminEmail = adminEmail ? adminEmail.trim().toLowerCase() : email.trim().toLowerCase();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            role: requestedRole,
            admin_email: trimmedAdminEmail,
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // If user is logged in immediately (email confirm off)
      if (data.session && data.user) {
        const { role: assignedRole, schoolAdminId, adminEmail: resolvedAdminEmail } = await resolveUserRole(
          data.user.id,
          data.user.email || email,
          requestedRole,
          trimmedAdminEmail
        );

        const profile: UserProfile = {
          id: data.user.id,
          email: data.user.email || email,
          name: fullName || email.split('@')[0],
          role: assignedRole,
          schoolAdminId,
          adminEmail: resolvedAdminEmail,
        };

        db.setActiveUser(data.user.id, schoolAdminId);
        setUser(profile);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
        db.logActivity('INSERT', 'user_roles', profile.id, `Created account as ${assignedRole.toUpperCase()}`);
        await db.syncFromCloud();
        return {
          success: true,
          message: 'Account created and signed in successfully!',
        };
      }

      return {
        success: true,
        requiresEmailConfirmation: true,
        message: 'Account registered! A confirmation email has been sent. Please verify your email to sign in.',
      };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to create account' };
    }
  };

  // Real Sign Out with Supabase Auth
  const logout = async (): Promise<void> => {
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      db.setActiveUser(null, null);
      db.clearLocalOperationalCache();
      setUser(null);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  const loginAsDemo = (demoRole: UserRole) => {
    if (!ALLOW_DEMO_MODE) return;
    const profile: UserProfile =
      demoRole === 'admin'
        ? {
            id: 'demo-admin-kavya',
            email: 'kavya@drive.example',
            name: 'Kavya Rao',
            role: 'admin',
            schoolAdminId: 'demo-admin-kavya',
            adminEmail: 'kavya@drive.example',
          }
        : {
            id: 'demo-staff-reception',
            email: 'staff@drive.example',
            name: 'Reception Desk',
            role: 'staff',
            schoolAdminId: 'demo-admin-kavya',
            adminEmail: 'kavya@drive.example',
          };
    db.setActiveUser(profile.id, profile.schoolAdminId);
    db.ensureInitialized(false, false);
    setUser(profile);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        isAdmin,
        isStaff,
        loading,
        login,
        signup,
        logout,
        loginAsDemo,
        allowDemoMode: ALLOW_DEMO_MODE,
        isSupabaseConnected: isSupabaseConfigured,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
