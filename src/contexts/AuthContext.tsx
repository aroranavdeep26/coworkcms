import React, { createContext, useContext, ReactNode } from 'react';

interface LocalUser {
  id: string;
}

interface AuthContextType {
  user: LocalUser | null;
  session: null;
  loading: boolean;
}

const STUB_USER: LocalUser = { id: 'local-user' };

const AuthContext = createContext<AuthContextType>({
  user: STUB_USER,
  session: null,
  loading: false,
});

export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  return (
    <AuthContext.Provider value={{ user: STUB_USER, session: null, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
};
