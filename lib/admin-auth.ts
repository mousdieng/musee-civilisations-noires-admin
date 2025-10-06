import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin' | 'editor';
}

export interface AdminSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

/**
 * Get admin session from localStorage
 */
export function getAdminSession(): AdminSession | null {
  if (typeof window === 'undefined') return null;

  const sessionData = localStorage.getItem('adminSession');
  if (!sessionData) return null;

  try {
    return JSON.parse(sessionData);
  } catch {
    return null;
  }
}

/**
 * Get admin user from localStorage
 */
export function getAdminUser(): AdminUser | null {
  if (typeof window === 'undefined') return null;

  const userData = localStorage.getItem('adminUser');
  if (!userData) return null;

  try {
    return JSON.parse(userData);
  } catch {
    return null;
  }
}

/**
 * Check if user is authenticated and session is valid
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = getAdminSession();

  if (!session) return false;

  // Check if token is expired
  if (session.expires_at && session.expires_at < Date.now() / 1000) {
    return false;
  }

  // Verify token with Supabase
  const { data, error } = await supabase.auth.getUser(session.access_token);

  if (error || !data.user) {
    clearAdminSession();
    return false;
  }

  return true;
}

/**
 * Check if user has required role
 */
export function hasRole(requiredRole: AdminUser['role']): boolean {
  const user = getAdminUser();
  if (!user) return false;

  const roleHierarchy = {
    'editor': 1,
    'admin': 2,
    'super_admin': 3
  };

  return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
}

/**
 * Logout admin user
 */
export async function logout() {
  const session = getAdminSession();

  if (session) {
    await supabase.auth.signOut();
  }

  clearAdminSession();
}

/**
 * Clear admin session from localStorage
 */
function clearAdminSession() {
  if (typeof window === 'undefined') return;

  localStorage.removeItem('adminSession');
  localStorage.removeItem('adminUser');
}

/**
 * Refresh admin session
 */
export async function refreshSession(): Promise<boolean> {
  const session = getAdminSession();

  if (!session?.refresh_token) return false;

  const { data, error } = await supabase.auth.refreshSession({
    refresh_token: session.refresh_token
  });

  if (error || !data.session) {
    clearAdminSession();
    return false;
  }

  // Update session in localStorage
  localStorage.setItem('adminSession', JSON.stringify({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_at: data.session.expires_at
  }));

  return true;
}
