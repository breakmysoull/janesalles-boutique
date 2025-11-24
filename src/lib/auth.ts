import { ValidationError, RegisterData, LoginCredentials } from '@/types/auth';

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (password.length < 8) {
    errors.push({
      field: 'password',
      message: 'A senha deve ter pelo menos 8 caracteres'
    });
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    errors.push({
      field: 'password',
      message: 'A senha deve conter pelo menos uma letra minúscula'
    });
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push({
      field: 'password',
      message: 'A senha deve conter pelo menos uma letra maiúscula'
    });
  }
  
  if (!/(?=.*\d)/.test(password)) {
    errors.push({
      field: 'password',
      message: 'A senha deve conter pelo menos um número'
    });
  }
  
  return errors;
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
  return phoneRegex.test(phone);
};

export const formatPhone = (phone: string): string => {
  const numbers = phone.replace(/\D/g, '');
  
  if (numbers.length === 11) {
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
  } else if (numbers.length === 10) {
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
  }
  
  return phone;
};

export const validateRegisterData = (data: RegisterData): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (!data.name.trim()) {
    errors.push({
      field: 'name',
      message: 'Nome é obrigatório'
    });
  } else if (data.name.trim().length < 2) {
    errors.push({
      field: 'name',
      message: 'Nome deve ter pelo menos 2 caracteres'
    });
  }
  
  if (!data.email.trim()) {
    errors.push({
      field: 'email',
      message: 'Email é obrigatório'
    });
  } else if (!validateEmail(data.email)) {
    errors.push({
      field: 'email',
      message: 'Email inválido'
    });
  }
  
  const passwordErrors = validatePassword(data.password);
  errors.push(...passwordErrors);
  
  if (data.password !== data.confirmPassword) {
    errors.push({
      field: 'confirmPassword',
      message: 'As senhas não coincidem'
    });
  }
  
  if (data.phone && !validatePhone(data.phone)) {
    errors.push({
      field: 'phone',
      message: 'Telefone inválido. Use o formato (11) 99999-9999'
    });
  }
  
  if (!data.acceptTerms) {
    errors.push({
      field: 'acceptTerms',
      message: 'Você deve aceitar os termos de uso'
    });
  }
  
  return errors;
};

export const validateLoginData = (data: LoginCredentials): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (!data.email.trim()) {
    errors.push({
      field: 'email',
      message: 'Email é obrigatório'
    });
  } else if (!validateEmail(data.email)) {
    errors.push({
      field: 'email',
      message: 'Email inválido'
    });
  }
  
  if (!data.password.trim()) {
    errors.push({
      field: 'password',
      message: 'Senha é obrigatória'
    });
  }
  
  return errors;
};

export const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const generateToken = (): string => {
  return `token_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
};

export const isTokenExpired = (token: string): boolean => {
  // Em uma implementação real, você decodificaria o JWT
  // Por enquanto, vamos simular que tokens são válidos por 24h
  const tokenData = localStorage.getItem('token_created_at');
  if (!tokenData) return true;
  
  const createdAt = parseInt(tokenData);
  const now = Date.now();
  const twentyFourHours = 24 * 60 * 60 * 1000;
  
  return (now - createdAt) > twentyFourHours;
};

export const clearAuthData = (): void => {
  localStorage.removeItem('user');
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_role');
  localStorage.removeItem('token_created_at');
  localStorage.removeItem('remember_me');
};

export const saveAuthData = (user: any, token: string, rememberMe: boolean = false): void => {
  if (rememberMe) {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user_role', user.role);
    localStorage.setItem('token_created_at', Date.now().toString());
    localStorage.setItem('remember_me', 'true');
  } else {
    // Usar sessionStorage para sessão temporária
    sessionStorage.setItem('user', JSON.stringify(user));
    sessionStorage.setItem('auth_token', token);
    sessionStorage.setItem('user_role', user.role);
    sessionStorage.setItem('token_created_at', Date.now().toString());
  }
};

export const getAuthData = (): { user: any; token: string } | null => {
  // Verificar primeiro localStorage (remember me)
  let user = localStorage.getItem('user');
  let token = localStorage.getItem('auth_token');
  
  // Se não encontrar, verificar sessionStorage
  if (!user || !token) {
    user = sessionStorage.getItem('user');
    token = sessionStorage.getItem('auth_token');
  }
  
  if (user && token) {
    try {
      return {
        user: JSON.parse(user),
        token
      };
    } catch (error) {
      clearAuthData();
      return null;
    }
  }
  
  return null;
};