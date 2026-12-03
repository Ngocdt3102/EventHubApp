import { createContext, useContext } from 'react';
import { useAccountData } from '../data/useAccountData';

export const AuthSession = createContext<ReturnType<typeof useAccountData> & {
  socialError: string;
  setSession: (token: string | null, remember?: boolean) => Promise<void>;
} | null>(null);

export function useAuthSession() {
  const value = useContext(AuthSession);
  if (!value) throw new Error('AuthSession provider is missing.');
  return value;
}
