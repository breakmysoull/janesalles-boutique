import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User, 
  AuthContextType, 
  LoginCredentials, 
  RegisterData, 
  Address 
} from '@/types/auth';
import { toast } from '@/hooks/use-toast';
import { 
  validateLoginData, 
  validateRegisterData, 
  generateUserId, 
  generateToken,
  clearAuthData,
  saveAuthData,
  getAuthData,
  isTokenExpired
} from '@/lib/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Verificar se há usuário salvo
    const authData = getAuthData();
    
    if (authData && !isTokenExpired(authData.token)) {
      setUser(authData.user);
      setToken(authData.token);
    } else {
      clearAuthData();
    }
    
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      // Validar dados de entrada
      const validationErrors = validateLoginData(credentials);
      if (validationErrors.length > 0) {
        toast({
          title: "Dados inválidos",
          description: validationErrors[0].message,
          variant: "destructive",
        });
        setIsLoading(false);
        return false;
      }

      // Simular login - em produção, fazer chamada para API
      // Login de administrador
      if (credentials.email === 'admin@plusgospel.com' && credentials.password === 'admin123') {
        const adminUser: User = {
          id: 'admin1',
          name: 'Administrador',
          email: credentials.email,
          phone: '(11) 99999-9999',
          role: 'admin',
          addresses: [],
          orders: [],
          preferences: {
            newsletter: false,
            smsNotifications: false,
            favoriteCategories: [],
            size: 'M',
            wishlist: []
          },
          createdAt: new Date(),
          updatedAt: new Date(),
          isActive: true,
          emailVerified: true
        };

        const newToken = generateToken();
        setUser(adminUser);
        setToken(newToken);
        saveAuthData(adminUser, newToken, credentials.rememberMe || false);
        
        toast({
          title: "Login administrativo realizado!",
          description: `Bem-vindo, ${adminUser.name}!`,
        });
        
        setIsLoading(false);
        return true;
      }
      // Login de cliente normal
      else if (credentials.email === 'teste@gospel.com' && credentials.password === '123456') {
        const mockUser: User = {
          id: '1',
          name: 'Maria Santos',
          email: credentials.email,
          phone: '(11) 99999-9999',
          role: 'customer',
          addresses: [
            {
              id: '1',
              street: 'Rua das Flores',
              number: '123',
              complement: 'Apto 45',
              neighborhood: 'Centro',
              city: 'São Paulo',
              state: 'SP',
              zipCode: '01234-567',
              isDefault: true,
              label: 'Casa'
            }
          ],
          orders: [],
          preferences: {
            newsletter: true,
            smsNotifications: true,
            favoriteCategories: ['vestidos', 'blusas'],
            size: 'M',
            wishlist: []
          },
          createdAt: new Date(),
          updatedAt: new Date(),
          isActive: true,
          emailVerified: true
        };

        const newToken = generateToken();
        setUser(mockUser);
        setToken(newToken);
        saveAuthData(mockUser, newToken, credentials.rememberMe || false);
        
        toast({
          title: "Login realizado!",
          description: `Bem-vinda, ${mockUser.name}!`,
        });
        
        setIsLoading(false);
        return true;
      } else {
        toast({
          title: "Erro no login",
          description: "Email ou senha incorretos.",
          variant: "destructive",
        });
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      toast({
        title: "Erro no login",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      setIsLoading(false);
      return false;
    }
  };

  const register = async (data: RegisterData): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      // Validar dados de entrada
      const validationErrors = validateRegisterData(data);
      if (validationErrors.length > 0) {
        toast({
          title: "Dados inválidos",
          description: validationErrors[0].message,
          variant: "destructive",
        });
        setIsLoading(false);
        return false;
      }

      // Simular registro - em produção, fazer chamada para API
      const newUser: User = {
        id: generateUserId(),
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: 'customer',
        addresses: [],
        orders: [],
        preferences: {
          newsletter: data.newsletter || false,
          smsNotifications: false,
          favoriteCategories: [],
          size: 'M',
          wishlist: []
        },
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        emailVerified: false
      };

      const newToken = generateToken();
      setUser(newUser);
      setToken(newToken);
      saveAuthData(newUser, newToken, false); // Não lembrar por padrão no registro
      
      toast({
        title: "Conta criada!",
        description: `Bem-vinda, ${data.name}! Verifique seu email para ativar sua conta.`,
      });
      
      setIsLoading(false);
      return true;
    } catch (error) {
      toast({
        title: "Erro no cadastro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    clearAuthData();
    
    toast({
      title: "Logout realizado",
      description: "Você foi desconectada com sucesso.",
    });
  };

  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const updatedUser = { 
        ...user, 
        ...data,
        updatedAt: new Date()
      };
      
      setUser(updatedUser);
      
      // Atualizar dados salvos
      const authData = getAuthData();
      if (authData) {
        saveAuthData(updatedUser, authData.token, !!localStorage.getItem('remember_me'));
      }
      
      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas.",
      });
      
      return true;
    } catch (error) {
      toast({
        title: "Erro na atualização",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      return false;
    }
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      // Simular reset de senha - em produção, fazer chamada para API
      toast({
        title: "Email enviado!",
        description: "Verifique sua caixa de entrada para redefinir sua senha.",
      });
      return true;
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      return false;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      // Em produção, validar senha atual com API
      toast({
        title: "Senha alterada!",
        description: "Sua senha foi atualizada com sucesso.",
      });
      return true;
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      return false;
    }
  };

  const addAddress = async (addressData: Omit<Address, 'id'>): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const newAddress: Address = {
        ...addressData,
        id: `addr_${Date.now()}`
      };
      
      const updatedUser = {
        ...user,
        addresses: [...user.addresses, newAddress],
        updatedAt: new Date()
      };
      
      setUser(updatedUser);
      
      // Atualizar dados salvos
      const authData = getAuthData();
      if (authData) {
        saveAuthData(updatedUser, authData.token, !!localStorage.getItem('remember_me'));
      }
      
      toast({
        title: "Endereço adicionado!",
        description: "Novo endereço foi salvo com sucesso.",
      });
      
      return true;
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateAddress = async (id: string, addressData: Partial<Address>): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const updatedAddresses = user.addresses.map(addr => 
        addr.id === id ? { ...addr, ...addressData } : addr
      );
      
      const updatedUser = {
        ...user,
        addresses: updatedAddresses,
        updatedAt: new Date()
      };
      
      setUser(updatedUser);
      
      // Atualizar dados salvos
      const authData = getAuthData();
      if (authData) {
        saveAuthData(updatedUser, authData.token, !!localStorage.getItem('remember_me'));
      }
      
      toast({
        title: "Endereço atualizado!",
        description: "Endereço foi atualizado com sucesso.",
      });
      
      return true;
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteAddress = async (id: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const updatedAddresses = user.addresses.filter(addr => addr.id !== id);
      
      const updatedUser = {
        ...user,
        addresses: updatedAddresses,
        updatedAt: new Date()
      };
      
      setUser(updatedUser);
      
      // Atualizar dados salvos
      const authData = getAuthData();
      if (authData) {
        saveAuthData(updatedUser, authData.token, !!localStorage.getItem('remember_me'));
      }
      
      toast({
        title: "Endereço removido!",
        description: "Endereço foi removido com sucesso.",
      });
      
      return true;
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      return false;
    }
  };

  const addToWishlist = async (productId: string): Promise<boolean> => {
    if (!user || !user.preferences) return false;
    
    try {
      const updatedPreferences = {
        ...user.preferences,
        wishlist: [...user.preferences.wishlist, productId]
      };
      
      const updatedUser = {
        ...user,
        preferences: updatedPreferences,
        updatedAt: new Date()
      };
      
      setUser(updatedUser);
      
      // Atualizar dados salvos
      const authData = getAuthData();
      if (authData) {
        saveAuthData(updatedUser, authData.token, !!localStorage.getItem('remember_me'));
      }
      
      toast({
        title: "Adicionado aos favoritos!",
        description: "Produto foi adicionado à sua lista de desejos.",
      });
      
      return true;
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      return false;
    }
  };

  const removeFromWishlist = async (productId: string): Promise<boolean> => {
    if (!user || !user.preferences) return false;
    
    try {
      const updatedPreferences = {
        ...user.preferences,
        wishlist: user.preferences.wishlist.filter(id => id !== productId)
      };
      
      const updatedUser = {
        ...user,
        preferences: updatedPreferences,
        updatedAt: new Date()
      };
      
      setUser(updatedUser);
      
      // Atualizar dados salvos
      const authData = getAuthData();
      if (authData) {
        saveAuthData(updatedUser, authData.token, !!localStorage.getItem('remember_me'));
      }
      
      toast({
        title: "Removido dos favoritos!",
        description: "Produto foi removido da sua lista de desejos.",
      });
      
      return true;
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      return false;
    }
  };

  const refreshUser = async (): Promise<void> => {
    // Em produção, fazer chamada para API para buscar dados atualizados
    const authData = getAuthData();
    if (authData && !isTokenExpired(authData.token)) {
      setUser(authData.user);
      setToken(authData.token);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        token,
        login,
        register,
        logout,
        updateProfile,
        resetPassword,
        changePassword,
        addAddress,
        updateAddress,
        deleteAddress,
        addToWishlist,
        removeFromWishlist,
        refreshUser,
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