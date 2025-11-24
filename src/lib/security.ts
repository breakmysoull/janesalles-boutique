import { CreditCard, Customer } from '@/types/payment';

/**
 * Utilitários de segurança para o sistema de pagamentos
 */

// Chave para criptografia local (em produção, deve vir de variáveis de ambiente)
const ENCRYPTION_KEY = 'plusgospel-boutique-2024-secure-key';

/**
 * Criptografia simples para dados sensíveis (Base64 + XOR)
 * NOTA: Em produção, use bibliotecas como crypto-js ou similar
 */
export const encrypt = (text: string): string => {
  try {
    const encoded = btoa(text);
    let result = '';
    for (let i = 0; i < encoded.length; i++) {
      result += String.fromCharCode(
        encoded.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length)
      );
    }
    return btoa(result);
  } catch (error) {
    console.error('Erro na criptografia:', error);
    return text;
  }
};

/**
 * Descriptografia de dados
 */
export const decrypt = (encryptedText: string): string => {
  try {
    const decoded = atob(encryptedText);
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(
        decoded.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length)
      );
    }
    return atob(result);
  } catch (error) {
    console.error('Erro na descriptografia:', error);
    return encryptedText;
  }
};

/**
 * Mascarar número do cartão de crédito
 */
export const maskCreditCard = (cardNumber: string): string => {
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.length < 4) return cleaned;
  
  const firstFour = cleaned.slice(0, 4);
  const lastFour = cleaned.slice(-4);
  const middle = '*'.repeat(Math.max(0, cleaned.length - 8));
  
  return `${firstFour}${middle}${lastFour}`;
};

/**
 * Mascarar CVV
 */
export const maskCVV = (cvv: string): string => {
  return '*'.repeat(cvv.length);
};

/**
 * Mascarar email
 */
export const maskEmail = (email: string): string => {
  const [username, domain] = email.split('@');
  if (!username || !domain) return email;
  
  const maskedUsername = username.length > 2 
    ? `${username[0]}${'*'.repeat(username.length - 2)}${username[username.length - 1]}`
    : username;
    
  return `${maskedUsername}@${domain}`;
};

/**
 * Mascarar CPF/CNPJ
 */
export const maskDocument = (document: string): string => {
  const cleaned = document.replace(/\D/g, '');
  
  if (cleaned.length === 11) {
    // CPF: 123.***.**-01
    return `${cleaned.slice(0, 3)}.***.**-${cleaned.slice(-2)}`;
  } else if (cleaned.length === 14) {
    // CNPJ: 12.***.***/****-01
    return `${cleaned.slice(0, 2)}.***.***/****-${cleaned.slice(-2)}`;
  }
  
  return document;
};

/**
 * Mascarar telefone
 */
export const maskPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ****-${cleaned.slice(-4)}`;
  } else if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ****-${cleaned.slice(-4)}`;
  }
  return phone;
};

/**
 * Validar número do cartão de crédito usando algoritmo de Luhn
 */
export const validateCreditCard = (cardNumber: string): boolean => {
  const cleaned = cardNumber.replace(/\D/g, '');
  
  if (cleaned.length < 13 || cleaned.length > 19) {
    return false;
  }
  
  let sum = 0;
  let isEven = false;
  
  // Algoritmo de Luhn
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i]);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
};

/**
 * Detectar bandeira do cartão
 */
export const detectCardBrand = (cardNumber: string): string => {
  const cleaned = cardNumber.replace(/\D/g, '');
  
  // Visa
  if (/^4/.test(cleaned)) {
    return 'visa';
  }
  
  // Mastercard
  if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) {
    return 'mastercard';
  }
  
  // American Express
  if (/^3[47]/.test(cleaned)) {
    return 'amex';
  }
  
  // Elo
  if (/^(4011|4312|4389|4514|4573|6277|6362|6363|6504|6505|6516|6550)/.test(cleaned)) {
    return 'elo';
  }
  
  // Hipercard
  if (/^(384100|384140|384160|606282|637095|637568|60)/.test(cleaned)) {
    return 'hipercard';
  }
  
  return 'unknown';
};

/**
 * Validar data de expiração do cartão
 */
export const validateExpiryDate = (month: string, year: string): boolean => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  
  const expMonth = parseInt(month);
  const expYear = parseInt(year);
  
  if (expMonth < 1 || expMonth > 12) {
    return false;
  }
  
  if (expYear < currentYear) {
    return false;
  }
  
  if (expYear === currentYear && expMonth < currentMonth) {
    return false;
  }
  
  return true;
};

/**
 * Validar CVV
 */
export const validateCVV = (cvv: string, cardBrand: string): boolean => {
  const cleaned = cvv.replace(/\D/g, '');
  
  if (cardBrand === 'amex') {
    return cleaned.length === 4;
  }
  
  return cleaned.length === 3;
};

/**
 * Validar email
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validar CPF
 */
export const validateCPF = (cpf: string): boolean => {
  const cleaned = cpf.replace(/\D/g, '');
  
  if (cleaned.length !== 11) return false;
  
  // Verificar se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(cleaned)) return false;
  
  // Validar dígitos verificadores
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned[i]) * (10 - i);
  }
  
  let digit1 = 11 - (sum % 11);
  if (digit1 > 9) digit1 = 0;
  
  if (parseInt(cleaned[9]) !== digit1) return false;
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned[i]) * (11 - i);
  }
  
  let digit2 = 11 - (sum % 11);
  if (digit2 > 9) digit2 = 0;
  
  return parseInt(cleaned[10]) === digit2;
};

/**
 * Validar CNPJ
 */
export const validateCNPJ = (cnpj: string): boolean => {
  const cleaned = cnpj.replace(/\D/g, '');
  
  if (cleaned.length !== 14) return false;
  
  // Verificar se todos os dígitos são iguais
  if (/^(\d)\1{13}$/.test(cleaned)) return false;
  
  // Validar primeiro dígito verificador
  let sum = 0;
  let weight = 5;
  
  for (let i = 0; i < 12; i++) {
    sum += parseInt(cleaned[i]) * weight;
    weight = weight === 2 ? 9 : weight - 1;
  }
  
  let digit1 = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (parseInt(cleaned[12]) !== digit1) return false;
  
  // Validar segundo dígito verificador
  sum = 0;
  weight = 6;
  
  for (let i = 0; i < 13; i++) {
    sum += parseInt(cleaned[i]) * weight;
    weight = weight === 2 ? 9 : weight - 1;
  }
  
  let digit2 = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  return parseInt(cleaned[13]) === digit2;
};

/**
 * Sanitizar dados do cartão de crédito para armazenamento seguro
 */
export const sanitizeCreditCardData = (cardData: CreditCard): Partial<CreditCard> => {
  return {
    // Armazenar apenas os últimos 4 dígitos
    number: cardData.number.slice(-4),
    holderName: cardData.holderName,
    expiryMonth: cardData.expiryMonth,
    expiryYear: cardData.expiryYear,
    // NUNCA armazenar o CVV
    cvv: undefined
  };
};

/**
 * Sanitizar dados do cliente para logs
 */
export const sanitizeCustomerData = (customerData: Customer): Partial<Customer> => {
  return {
    name: customerData.name,
    email: maskEmail(customerData.email),
    phone: maskPhone(customerData.phone),
    document: maskDocument(customerData.document)
  };
};

/**
 * Gerar token seguro para transações
 */
export const generateSecureToken = (): string => {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2);
  const combined = `${timestamp}-${random}`;
  
  return encrypt(combined);
};

/**
 * Validar força da senha (para futuras implementações)
 */
export const validatePasswordStrength = (password: string): {
  isValid: boolean;
  score: number;
  feedback: string[];
} => {
  const feedback: string[] = [];
  let score = 0;
  
  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('Senha deve ter pelo menos 8 caracteres');
  }
  
  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Senha deve conter letras minúsculas');
  }
  
  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Senha deve conter letras maiúsculas');
  }
  
  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('Senha deve conter números');
  }
  
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Senha deve conter caracteres especiais');
  }
  
  return {
    isValid: score >= 4,
    score,
    feedback
  };
};

/**
 * Rate limiting simples para tentativas de pagamento
 */
class RateLimiter {
  private attempts: Map<string, { count: number; lastAttempt: number }> = new Map();
  private readonly maxAttempts = 5;
  private readonly windowMs = 15 * 60 * 1000; // 15 minutos
  
  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const record = this.attempts.get(identifier);
    
    if (!record) {
      this.attempts.set(identifier, { count: 1, lastAttempt: now });
      return true;
    }
    
    // Reset se passou da janela de tempo
    if (now - record.lastAttempt > this.windowMs) {
      this.attempts.set(identifier, { count: 1, lastAttempt: now });
      return true;
    }
    
    // Incrementar tentativas
    record.count++;
    record.lastAttempt = now;
    
    return record.count <= this.maxAttempts;
  }
  
  getRemainingAttempts(identifier: string): number {
    const record = this.attempts.get(identifier);
    if (!record) return this.maxAttempts;
    
    const now = Date.now();
    if (now - record.lastAttempt > this.windowMs) {
      return this.maxAttempts;
    }
    
    return Math.max(0, this.maxAttempts - record.count);
  }
}

export const paymentRateLimiter = new RateLimiter();