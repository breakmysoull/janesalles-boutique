import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types/product';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    // Mock login - in production, this would call an API
    if (email && password) {
      const mockUser: User = {
        id: '1',
        name: 'Maria Silva',
        email: email,
        phone: '(11) 98765-4321',
        addresses: [
          {
            id: '1',
            street: 'Rua das Flores',
            number: '123',
            complement: 'Apto 45',
            neighborhood: 'Jardim Primavera',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01234-567',
            isDefault: true,
          },
        ],
        orders: [],
      };
      setUser(mockUser);
    } else {
      throw new Error('Credenciais inválidas');
    }
  };

  const logout = () => {
    setUser(null);
  };

  const register = async (name: string, email: string, password: string) => {
    // Mock registration - in production, this would call an API
    if (name && email && password) {
      const newUser: User = {
        id: Date.now().toString(),
        name,
        email,
        addresses: [],
        orders: [],
      };
      setUser(newUser);
    } else {
      throw new Error('Dados inválidos');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};