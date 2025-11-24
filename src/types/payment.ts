// Payment Types for E-commerce System

export type PaymentMethod = 'credit_card' | 'debit_card' | 'pix' | 'boleto' | 'bank_transfer' | 'pagseguro' | 'mercadopago';

export type PaymentGateway = 'stripe' | 'pagseguro' | 'mercadopago';

export type PaymentStatus = 
  | 'pending' 
  | 'processing' 
  | 'approved' 
  | 'declined' 
  | 'cancelled' 
  | 'refunded' 
  | 'expired';

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'elo' | 'hipercard' | 'diners';

export interface Address {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Customer {
  id?: string;
  name: string;
  email: string;
  phone: string;
  document: string; // CPF/CNPJ
  address: Address;
}

export interface CreditCard {
  number: string;
  holderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  brand?: CardBrand;
}

export interface InstallmentOption {
  number: number;
  amount: number;
  totalAmount: number;
  interestRate: number;
  interestFree: boolean;
}

export interface PaymentData {
  method: PaymentMethod;
  gateway: PaymentGateway;
  amount: number;
  currency: string;
  customer: Customer;
  creditCard?: CreditCard;
  installments?: number;
  description?: string;
  orderId: string;
}

export interface PaymentResponse {
  id: string;
  status: PaymentStatus;
  transactionId?: string;
  gatewayResponse?: any;
  paymentUrl?: string; // For PIX QR Code or Boleto URL
  qrCode?: string; // PIX QR Code
  barCode?: string; // Boleto bar code
  expiresAt?: Date;
  paidAt?: Date;
  amount: number;
  fees?: number;
  netAmount?: number;
  installments?: number;
  errorMessage?: string;
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  customerId: string;
  method: PaymentMethod;
  gateway: PaymentGateway;
  status: PaymentStatus;
  amount: number;
  currency: string;
  installments?: number;
  gatewayTransactionId?: string;
  gatewayResponse?: any;
  createdAt: Date;
  updatedAt: Date;
  paidAt?: Date;
  expiresAt?: Date;
  metadata?: Record<string, any>;
}

export interface PaymentConfig {
  stripe?: {
    publicKey: string;
    secretKey: string;
    webhookSecret: string;
  };
  pagseguro?: {
    email: string;
    token: string;
    appId: string;
    appKey: string;
    sandbox: boolean;
  };
  mercadopago?: {
    publicKey: string;
    accessToken: string;
    clientId: string;
    clientSecret: string;
    sandbox: boolean;
  };
}

export interface PaymentWebhook {
  id: string;
  gateway: PaymentGateway;
  event: string;
  transactionId: string;
  status: PaymentStatus;
  data: any;
  processedAt?: Date;
  createdAt: Date;
}

export interface PaymentError {
  code: string;
  message: string;
  details?: any;
  gateway?: PaymentGateway;
}

export interface CheckoutData {
  customer: Customer;
  paymentMethod: PaymentMethod;
  gateway: PaymentGateway;
  creditCard?: CreditCard;
  installments?: number;
  saveCard?: boolean;
  acceptTerms: boolean;
}

export interface PaymentSummary {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  installmentOptions?: InstallmentOption[];
}

// Gateway-specific interfaces
export interface StripePaymentIntent {
  id: string;
  client_secret: string;
  status: string;
  amount: number;
  currency: string;
}

export interface PagSeguroTransaction {
  code: string;
  reference: string;
  type: number;
  status: number;
  date: string;
  lastEventDate: string;
  paymentMethod: {
    type: number;
    code: number;
  };
  grossAmount: number;
  discountAmount: number;
  netAmount: number;
  extraAmount: number;
  installmentCount: number;
}

export interface MercadoPagoPayment {
  id: number;
  status: string;
  status_detail: string;
  operation_type: string;
  date_created: string;
  date_approved?: string;
  money_release_date?: string;
  currency_id: string;
  transaction_amount: number;
  net_received_amount: number;
  total_paid_amount: number;
  installments: number;
  payment_method_id: string;
  payment_type_id: string;
}

// Utility types
export type PaymentMethodConfig = {
  [K in PaymentMethod]: {
    enabled: boolean;
    minAmount?: number;
    maxAmount?: number;
    maxInstallments?: number;
    interestRate?: number;
    interestFreeInstallments?: number;
  };
};

export interface PaymentValidation {
  isValid: boolean;
  errors: string[];
}