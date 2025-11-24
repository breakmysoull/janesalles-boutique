import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { 
  PaymentMethod, 
  PaymentGateway, 
  PaymentStatus, 
  PaymentData, 
  PaymentResponse, 
  PaymentTransaction, 
  CheckoutData, 
  PaymentSummary, 
  InstallmentOption,
  Customer,
  CreditCard,
  PaymentError
} from '../types/payment';

interface PaymentState {
  currentTransaction: PaymentTransaction | null;
  paymentHistory: PaymentTransaction[];
  selectedMethod: PaymentMethod | null;
  selectedGateway: PaymentGateway | null;
  customer: Customer | null;
  creditCard: CreditCard | null;
  installments: number;
  installmentOptions: InstallmentOption[];
  paymentSummary: PaymentSummary | null;
  isProcessing: boolean;
  error: PaymentError | null;
  lastPaymentResponse: PaymentResponse | null;
}

type PaymentAction =
  | { type: 'SET_PAYMENT_METHOD'; payload: PaymentMethod }
  | { type: 'SET_GATEWAY'; payload: PaymentGateway }
  | { type: 'SET_CUSTOMER'; payload: Customer }
  | { type: 'SET_CREDIT_CARD'; payload: CreditCard }
  | { type: 'SET_INSTALLMENTS'; payload: number }
  | { type: 'SET_INSTALLMENT_OPTIONS'; payload: InstallmentOption[] }
  | { type: 'SET_PAYMENT_SUMMARY'; payload: PaymentSummary }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: PaymentError | null }
  | { type: 'SET_CURRENT_TRANSACTION'; payload: PaymentTransaction }
  | { type: 'SET_PAYMENT_RESPONSE'; payload: PaymentResponse }
  | { type: 'ADD_TO_HISTORY'; payload: PaymentTransaction }
  | { type: 'CLEAR_PAYMENT_DATA' }
  | { type: 'LOAD_PAYMENT_HISTORY'; payload: PaymentTransaction[] };

const initialState: PaymentState = {
  currentTransaction: null,
  paymentHistory: [],
  selectedMethod: null,
  selectedGateway: null,
  customer: null,
  creditCard: null,
  installments: 1,
  installmentOptions: [],
  paymentSummary: null,
  isProcessing: false,
  error: null,
  lastPaymentResponse: null,
};

function paymentReducer(state: PaymentState, action: PaymentAction): PaymentState {
  switch (action.type) {
    case 'SET_PAYMENT_METHOD':
      return { ...state, selectedMethod: action.payload, error: null };
    
    case 'SET_GATEWAY':
      return { ...state, selectedGateway: action.payload, error: null };
    
    case 'SET_CUSTOMER':
      return { ...state, customer: action.payload };
    
    case 'SET_CREDIT_CARD':
      return { ...state, creditCard: action.payload };
    
    case 'SET_INSTALLMENTS':
      return { ...state, installments: action.payload };
    
    case 'SET_INSTALLMENT_OPTIONS':
      return { ...state, installmentOptions: action.payload };
    
    case 'SET_PAYMENT_SUMMARY':
      return { ...state, paymentSummary: action.payload };
    
    case 'SET_PROCESSING':
      return { ...state, isProcessing: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isProcessing: false };
    
    case 'SET_CURRENT_TRANSACTION':
      return { ...state, currentTransaction: action.payload };
    
    case 'SET_PAYMENT_RESPONSE':
      return { ...state, lastPaymentResponse: action.payload, isProcessing: false };
    
    case 'ADD_TO_HISTORY':
      return { 
        ...state, 
        paymentHistory: [action.payload, ...state.paymentHistory.slice(0, 49)] // Keep last 50
      };
    
    case 'LOAD_PAYMENT_HISTORY':
      return { ...state, paymentHistory: action.payload };
    
    case 'CLEAR_PAYMENT_DATA':
      return {
        ...initialState,
        paymentHistory: state.paymentHistory, // Keep history
      };
    
    default:
      return state;
  }
}

interface PaymentContextType extends PaymentState {
  // Payment method selection
  setPaymentMethod: (method: PaymentMethod) => void;
  setGateway: (gateway: PaymentGateway) => void;
  
  // Customer and card data
  setCustomer: (customer: Customer) => void;
  setCreditCard: (card: CreditCard) => void;
  setCreditCardData: (card: CreditCard) => void;
  
  // Installments
  setInstallments: (installments: number) => void;
  calculateInstallmentOptions: (amount: number, method: PaymentMethod) => InstallmentOption[];
  
  // Payment processing
  processPayment: (paymentData: PaymentData) => Promise<PaymentResponse>;
  checkPaymentStatus: (transactionId: string) => Promise<PaymentStatus>;
  
  // Payment summary
  updatePaymentSummary: (summary: PaymentSummary) => void;
  
  // Utility functions
  clearPaymentData: () => void;
  validatePaymentData: (data: CheckoutData) => { isValid: boolean; errors: string[] };
  
  // History management
  loadPaymentHistory: () => void;
  getTransactionById: (id: string) => PaymentTransaction | null;
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

export function PaymentProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(paymentReducer, initialState);

  // Load payment history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('payment_history');
    if (savedHistory) {
      try {
        const history = JSON.parse(savedHistory);
        dispatch({ type: 'LOAD_PAYMENT_HISTORY', payload: history });
      } catch (error) {
        console.error('Error loading payment history:', error);
      }
    }
  }, []);

  // Save payment history to localStorage when it changes
  useEffect(() => {
    if (state.paymentHistory.length > 0) {
      localStorage.setItem('payment_history', JSON.stringify(state.paymentHistory));
    }
  }, [state.paymentHistory]);

  const setPaymentMethod = useCallback((method: PaymentMethod) => {
    dispatch({ type: 'SET_PAYMENT_METHOD', payload: method });
    
    // Auto-select appropriate gateway based on method
    if (method === 'pix' || method === 'boleto') {
      dispatch({ type: 'SET_GATEWAY', payload: 'pagseguro' });
    } else if (method === 'credit_card' || method === 'debit_card') {
      dispatch({ type: 'SET_GATEWAY', payload: 'stripe' });
    }
  }, []);

  const setGateway = useCallback((gateway: PaymentGateway) => {
    dispatch({ type: 'SET_GATEWAY', payload: gateway });
  }, []);

  const setCustomer = useCallback((customer: Customer) => {
    dispatch({ type: 'SET_CUSTOMER', payload: customer });
  }, []);

  const setCreditCard = useCallback((card: CreditCard) => {
    dispatch({ type: 'SET_CREDIT_CARD', payload: card });
  }, []);

  const setCreditCardData = useCallback((card: CreditCard) => {
    dispatch({ type: 'SET_CREDIT_CARD', payload: card });
  }, []);

  const setInstallments = useCallback((installments: number) => {
    dispatch({ type: 'SET_INSTALLMENTS', payload: installments });
  }, []);

  const calculateInstallmentOptions = useCallback((amount: number, method: PaymentMethod): InstallmentOption[] => {
    if (method !== 'credit_card') return [];

    const options: InstallmentOption[] = [];
    const maxInstallments = 12;
    const interestFreeLimit = 3;
    const monthlyInterestRate = 0.0299; // 2.99% per month

    for (let i = 1; i <= maxInstallments; i++) {
      const isInterestFree = i <= interestFreeLimit;
      const interestRate = isInterestFree ? 0 : monthlyInterestRate;
      
      let installmentAmount: number;
      let totalAmount: number;

      if (isInterestFree) {
        installmentAmount = amount / i;
        totalAmount = amount;
      } else {
        // Calculate compound interest
        const factor = Math.pow(1 + interestRate, i);
        installmentAmount = (amount * interestRate * factor) / (factor - 1);
        totalAmount = installmentAmount * i;
      }

      options.push({
        number: i,
        amount: Math.round(installmentAmount * 100) / 100,
        totalAmount: Math.round(totalAmount * 100) / 100,
        interestRate: interestRate * 100,
        interestFree: isInterestFree,
      });
    }

    dispatch({ type: 'SET_INSTALLMENT_OPTIONS', payload: options });
    return options;
  }, []);

  const processPayment = useCallback(async (paymentData: PaymentData): Promise<PaymentResponse> => {
    dispatch({ type: 'SET_PROCESSING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // Create transaction record
      const transaction: PaymentTransaction = {
        id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        orderId: paymentData.orderId,
        customerId: paymentData.customer.id || 'guest',
        method: paymentData.method,
        gateway: paymentData.gateway,
        status: 'processing',
        amount: paymentData.amount,
        currency: paymentData.currency,
        installments: paymentData.installments,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      dispatch({ type: 'SET_CURRENT_TRANSACTION', payload: transaction });

      // Simulate payment processing (replace with actual gateway integration)
      const response = await simulatePaymentProcessing(paymentData);
      
      // Update transaction with response
      const updatedTransaction: PaymentTransaction = {
        ...transaction,
        status: response.status,
        gatewayTransactionId: response.transactionId,
        gatewayResponse: response.gatewayResponse,
        updatedAt: new Date(),
        paidAt: response.status === 'approved' ? new Date() : undefined,
        expiresAt: response.expiresAt,
      };

      dispatch({ type: 'SET_CURRENT_TRANSACTION', payload: updatedTransaction });
      dispatch({ type: 'ADD_TO_HISTORY', payload: updatedTransaction });
      dispatch({ type: 'SET_PAYMENT_RESPONSE', payload: response });

      return response;
    } catch (error) {
      const paymentError: PaymentError = {
        code: 'PAYMENT_PROCESSING_ERROR',
        message: error instanceof Error ? error.message : 'Erro desconhecido no processamento',
        gateway: paymentData.gateway,
      };
      
      dispatch({ type: 'SET_ERROR', payload: paymentError });
      throw paymentError;
    }
  }, []);

  const checkPaymentStatus = useCallback(async (transactionId: string): Promise<PaymentStatus> => {
    try {
      // Simulate status check (replace with actual gateway integration)
      const status = await simulateStatusCheck(transactionId);
      
      // Update current transaction if it matches
      if (state.currentTransaction?.gatewayTransactionId === transactionId) {
        const updatedTransaction = {
          ...state.currentTransaction,
          status,
          updatedAt: new Date(),
          paidAt: status === 'approved' ? new Date() : state.currentTransaction.paidAt,
        };
        dispatch({ type: 'SET_CURRENT_TRANSACTION', payload: updatedTransaction });
      }

      return status;
    } catch (error) {
      console.error('Error checking payment status:', error);
      return 'pending';
    }
  }, [state.currentTransaction]);

  const updatePaymentSummary = useCallback((summary: PaymentSummary) => {
    dispatch({ type: 'SET_PAYMENT_SUMMARY', payload: summary });
  }, []);

  const clearPaymentData = useCallback(() => {
    dispatch({ type: 'CLEAR_PAYMENT_DATA' });
  }, []);

  const validatePaymentData = useCallback((data: CheckoutData): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // Customer validation
    if (!data.customer.name.trim()) errors.push('Nome é obrigatório');
    if (!data.customer.email.trim()) errors.push('Email é obrigatório');
    if (!data.customer.phone.trim()) errors.push('Telefone é obrigatório');
    if (!data.customer.document.trim()) errors.push('CPF/CNPJ é obrigatório');

    // Address validation
    if (!data.customer.address.street.trim()) errors.push('Endereço é obrigatório');
    if (!data.customer.address.city.trim()) errors.push('Cidade é obrigatória');
    if (!data.customer.address.zipCode.trim()) errors.push('CEP é obrigatório');

    // Payment method specific validation
    if (data.paymentMethod === 'credit_card' || data.paymentMethod === 'debit_card') {
      if (!data.creditCard) {
        errors.push('Dados do cartão são obrigatórios');
      } else {
        if (!data.creditCard.number.trim()) errors.push('Número do cartão é obrigatório');
        if (!data.creditCard.holderName.trim()) errors.push('Nome do portador é obrigatório');
        if (!data.creditCard.expiryMonth.trim()) errors.push('Mês de vencimento é obrigatório');
        if (!data.creditCard.expiryYear.trim()) errors.push('Ano de vencimento é obrigatório');
        if (!data.creditCard.cvv.trim()) errors.push('CVV é obrigatório');
      }
    }

    // Terms acceptance
    if (!data.acceptTerms) errors.push('É necessário aceitar os termos e condições');

    return {
      isValid: errors.length === 0,
      errors,
    };
  }, []);

  const loadPaymentHistory = useCallback(() => {
    const savedHistory = localStorage.getItem('payment_history');
    if (savedHistory) {
      try {
        const history = JSON.parse(savedHistory);
        dispatch({ type: 'LOAD_PAYMENT_HISTORY', payload: history });
      } catch (error) {
        console.error('Error loading payment history:', error);
      }
    }
  }, []);

  const getTransactionById = useCallback((id: string): PaymentTransaction | null => {
    return state.paymentHistory.find(transaction => transaction.id === id) || null;
  }, [state.paymentHistory]);

  const value: PaymentContextType = {
    ...state,
    setPaymentMethod,
    setGateway,
    setCustomer,
    setCreditCard,
    setCreditCardData,
    setInstallments,
    calculateInstallmentOptions,
    processPayment,
    checkPaymentStatus,
    updatePaymentSummary,
    clearPaymentData,
    validatePaymentData,
    loadPaymentHistory,
    getTransactionById,
  };

  return (
    <PaymentContext.Provider value={value}>
      {children}
    </PaymentContext.Provider>
  );
}

export function usePayment() {
  const context = useContext(PaymentContext);
  if (context === undefined) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
}

// Simulation functions (replace with actual gateway integrations)
async function simulatePaymentProcessing(paymentData: PaymentData): Promise<PaymentResponse> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  const baseResponse = {
    id: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    amount: paymentData.amount,
    installments: paymentData.installments,
  };

  // Simulate different responses based on payment method
  switch (paymentData.method) {
    case 'credit_card':
    case 'debit_card':
      return {
        ...baseResponse,
        status: Math.random() > 0.1 ? 'approved' : 'declined',
        transactionId: `card_${Date.now()}`,
        paidAt: new Date(),
        fees: paymentData.amount * 0.039, // 3.9% fee
        netAmount: paymentData.amount * 0.961,
      };

    case 'pix':
      return {
        ...baseResponse,
        status: 'pending',
        transactionId: `pix_${Date.now()}`,
        qrCode: '00020126580014BR.GOV.BCB.PIX0136123e4567-e12b-12d1-a456-426614174000',
        expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
        fees: 0,
        netAmount: paymentData.amount,
      };

    case 'boleto':
      return {
        ...baseResponse,
        status: 'pending',
        transactionId: `boleto_${Date.now()}`,
        paymentUrl: 'https://example.com/boleto/123456789',
        barCode: '23793381286008231000000123456789012345678901',
        expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
        fees: 2.50,
        netAmount: paymentData.amount - 2.50,
      };

    default:
      throw new Error('Método de pagamento não suportado');
  }
}

async function simulateStatusCheck(transactionId: string): Promise<PaymentStatus> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate status progression
  const statuses: PaymentStatus[] = ['pending', 'processing', 'approved'];
  return statuses[Math.floor(Math.random() * statuses.length)];
}