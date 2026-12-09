import { create } from "zustand";
import { persist } from "zustand/middleware";
import { clearAuthCookies, setAuthCookies } from "@/lib/auth-cookies";

export type AuthRole = "user" | "vendor" | "delivery";

/** The subset of the backend user record the UI keeps. Never store the password hash. */
export interface AuthUser {
  id?: string;
  fullName?: string;
  email?: string;
  mobileNumber?: string;
  userType?: string;
  isRegistrationVerification?: boolean;
}

interface AuthState {
  token: string | null;
  role: AuthRole | null;
  user: AuthUser | null;
  setSession: (session: {
    token: string;
    role: AuthRole;
    user: AuthUser | null;
  }) => void;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      role: null,
      user: null,
      setSession: ({ token, role, user }) => {
        setAuthCookies(token, role);
        set({ token, role, user });
      },
      setUser: (user) => set({ user }),
      logout: () => {
        clearAuthCookies();
        set({ token: null, role: null, user: null });
      },
    }),
    {
      name: "zedle-auth",
      partialize: ({ token, role, user }) => ({ token, role, user }),
      // Keep the middleware cookies in step with what was persisted.
      onRehydrateStorage: () => (state) => {
        if (state?.token && state.role) {
          setAuthCookies(state.token, state.role);
        } else {
          clearAuthCookies();
        }
      },
    },
  ),
);
