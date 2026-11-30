// Session manager: one auth listener for the whole app. Navigation reads `user`
// to decide between the signed-out screens and the protected list screens (SRS 3.2.3).
import type { User } from 'firebase/auth';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { subscribeToAuth } from '../services/authService';

type AuthState = { user: User | null; initializing: boolean };
const AuthContext = createContext<AuthState>({ user: null, initializing: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, initializing: true });
  useEffect(() => subscribeToAuth(user => setState({ user, initializing: false })), []);
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
