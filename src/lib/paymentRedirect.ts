// Payment Redirect Service - Handles secure redirects to payment gateways
import { 
  PaymentData, 
  PaymentGateway, 
  PaymentMethod,
  Customer,
  PaymentConfig 
} from '../types/payment';

export interface RedirectPaymentData {
  orderId: string;
  amount: number;
  currency: string;
  customer: Customer;
  method: PaymentMethod;
  gateway: PaymentGateway;
  description?: string;
  installments?: number;
  returnUrl: string;
  cancelUrl: string;
  notificationUrl: string;
}

export interface RedirectResponse {
  success: boolean;
  redirectUrl?: string;
  transactionId?: string;
  error?: string;
  gatewayResponse?: any;
}

// Base class for payment redirect services
abstract class PaymentRedirectService {
  protected config: any;
  
  constructor(config: any) {
    this.config = config;
  }

  abstract createRedirectUrl(data: RedirectPaymentData): Promise<RedirectResponse>;
  abstract handleReturn(params: URLSearchParams): Promise<{ status: string; transactionId: string; orderId: string }>;
  abstract handleNotification(payload: any): Promise<{ status: string; transactionId: string; orderId: string }>;
}

// PagSeguro Redirect Service
export class PagSeguroRedirectService extends PaymentRedirectService {
  private readonly baseUrl: string;
  private readonly apiUrl: string;

  constructor(config: PaymentConfig['pagseguro']) {
    super(config);
    this.baseUrl = config?.sandbox 
      ? 'https://ws.sandbox.pagseguro.uol.com.br'
      : 'https://ws.pagseguro.uol.com.br';
    this.apiUrl = `${this.baseUrl}/v2/checkout`;
  }

  async createRedirectUrl(data: RedirectPaymentData): Promise<RedirectResponse> {
    try {
      // Prepare PagSeguro checkout data
      const checkoutData = {
        email: this.config.email,
        token: this.config.token,
        currency: 'BRL',
        reference: data.orderId,
        
        // Items
        itemId1: '001',
        itemDescription1: data.description || `Pedido ${data.orderId}`,
        itemAmount1: data.amount.toFixed(2),
        itemQuantity1: '1',

        // Customer data
        senderName: data.customer.name,
        senderEmail: data.customer.email,
        senderPhone: data.customer.phone?.replace(/\D/g, ''),
        senderCPF: data.customer.document,

        // Shipping address
        shippingType: '1', // PAC
        shippingCost: '0.00',
        shippingAddressStreet: data.customer.address.street,
        shippingAddressNumber: data.customer.address.number,
        shippingAddressComplement: data.customer.address.complement || '',
        shippingAddressDistrict: data.customer.address.neighborhood,
        shippingAddressCity: data.customer.address.city,
        shippingAddressState: data.customer.address.state,
        shippingAddressCountry: 'BRA',
        shippingAddressPostalCode: data.customer.address.zipCode.replace(/\D/g, ''),
        
        // URLs
        redirectURL: data.returnUrl,
        notificationURL: data.notificationUrl,
        
        // Payment method configuration
        paymentMethodGroup: this.getPaymentMethodConfig(data.method).type,
        
        // Installments (for credit card)
        ...(data.installments && data.installments > 1 && {
          installmentQuantity: data.installments,
          installmentValue: (data.amount / data.installments).toFixed(2)
        })
      };

      // Create checkout session with PagSeguro
      const response = await this.createCheckoutSession(checkoutData);
      
      if (response.success) {
        const redirectBaseUrl = this.config.sandbox
          ? 'https://sandbox.pagseguro.uol.com.br/v2/checkout/payment.html'
          : 'https://pagseguro.uol.com.br/v2/checkout/payment.html';
        
        return {
          success: true,
          redirectUrl: `${redirectBaseUrl}?code=${response.code}`,
          transactionId: response.code,
          gatewayResponse: response
        };
      } else {
        return {
          success: false,
          error: response.error || 'Erro ao criar sessão de pagamento no PagSeguro'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: `Erro PagSeguro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  async handleReturn(params: URLSearchParams): Promise<{ status: string; transactionId: string; orderId: string }> {
    const transactionId = params.get('transaction_id') || '';
    const orderId = params.get('reference') || '';
    
    // Check transaction status with PagSeguro API
    const status = await this.checkTransactionStatus(transactionId);
    
    return {
      status: this.mapPagSeguroStatus(status),
      transactionId,
      orderId
    };
  }

  async handleNotification(payload: any): Promise<{ status: string; transactionId: string; orderId: string }> {
    const notificationCode = payload.notificationCode;
    const notificationType = payload.notificationType;
    
    if (notificationType === 'transaction') {
      const transaction = await this.getTransactionByNotification(notificationCode);
      return {
        status: this.mapPagSeguroStatus(transaction.status),
        transactionId: transaction.code,
        orderId: transaction.reference
      };
    }
    
    throw new Error('Tipo de notificação não suportado');
  }

  private async createCheckoutSession(data: any): Promise<any> {
    // Simulate PagSeguro API call
    // In production, use actual PagSeguro API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          code: `CHECKOUT_${Date.now()}`,
          date: new Date().toISOString()
        });
      }, 1000);
    });
  }

  private async checkTransactionStatus(transactionId: string): Promise<number> {
    // Simulate status check
    return Math.random() > 0.5 ? 3 : 1; // 3 = paid, 1 = pending
  }

  private async getTransactionByNotification(notificationCode: string): Promise<any> {
    // Simulate notification processing
    return {
      code: `TXN_${Date.now()}`,
      reference: `ORDER_${Date.now()}`,
      status: 3 // paid
    };
  }

  private getPaymentMethodConfig(method: PaymentMethod) {
    switch (method) {
      case 'credit_card':
        return { type: 'CREDIT_CARD' };
      case 'debit_card':
        return { type: 'DEBIT_CARD' };
      case 'boleto':
        return { type: 'BOLETO' };
      case 'pix':
        return { type: 'PIX' };
      default:
        return { type: 'CREDIT_CARD' };
    }
  }

  private mapPagSeguroStatus(status: number): string {
    const statusMap: Record<number, string> = {
      1: 'pending',
      2: 'processing',
      3: 'approved',
      4: 'available',
      5: 'disputed',
      6: 'refunded',
      7: 'cancelled'
    };
    return statusMap[status] || 'pending';
  }
}

// Mercado Pago Implementation
export class MercadoPagoRedirectService extends PaymentRedirectService {
  private readonly apiUrl = process.env.NODE_ENV === 'production'
    ? 'https://api.mercadopago.com'
    : 'https://api.mercadopago.com'; // Same URL for both environments

  constructor(config: PaymentConfig['mercadopago']) {
    super(config);
  }

  async createRedirectUrl(data: RedirectPaymentData): Promise<RedirectResponse> {
    try {
      // Create Mercado Pago preference
      const preferenceData = {
        items: [
          {
            id: data.orderId,
            title: `Pedido ${data.orderId}`,
            description: data.description || `Compra na Plus Gospel Boutique`,
            quantity: 1,
            unit_price: data.amount,
            currency_id: 'BRL'
          }
        ],
        
        // Payer information
        payer: {
          name: data.customer.name,
          surname: data.customer.name.split(' ').slice(1).join(' '),
          email: data.customer.email,
          phone: {
            area_code: data.customer.phone?.substring(0, 2) || '',
            number: data.customer.phone?.substring(2) || ''
          },
          identification: {
            type: 'CPF',
            number: data.customer.document?.replace(/\D/g, '') || ''
          },
          address: {
            street_name: data.customer.address.street || '',
            street_number: parseInt(data.customer.address.number || '0'),
            zip_code: data.customer.address.zipCode?.replace(/\D/g, '') || ''
          }
        },

        // Payment methods configuration
        payment_methods: {
          excluded_payment_methods: this.getExcludedMethods(data.method),
          excluded_payment_types: this.getExcludedTypes(data.method),
          installments: data.installments || 12,
          default_installments: 1
        },

        // URLs
        back_urls: {
          success: `${window.location.origin}/payment-return?gateway=mercadopago&status=approved&orderId=${data.orderId}`,
          failure: `${window.location.origin}/payment-return?gateway=mercadopago&status=failure&orderId=${data.orderId}`,
          pending: `${window.location.origin}/payment-return?gateway=mercadopago&status=pending&orderId=${data.orderId}`
        },
        auto_return: 'approved',
        
        // Notification URL
        notification_url: `${process.env.REACT_APP_API_URL}/webhooks/mercadopago`,
        
        // External reference
        external_reference: data.orderId,
        
        // Expiration
        expires: true,
        expiration_date_from: new Date().toISOString(),
        expiration_date_to: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours

        // Statement descriptor
        statement_descriptor: 'PLUS GOSPEL BOUTIQUE'
      };

      // Create preference
      const response = await fetch(`${this.apiUrl}/checkout/preferences`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.REACT_APP_MERCADOPAGO_ACCESS_TOKEN}`
        },
        body: JSON.stringify(preferenceData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Mercado Pago API error: ${errorData.message || response.status}`);
      }

      const preference = await response.json();

      // Return appropriate redirect URL based on environment
      const redirectUrl = process.env.NODE_ENV === 'production'
        ? preference.init_point
        : preference.sandbox_init_point;

      if (!redirectUrl) {
        throw new Error('URL de redirecionamento não recebida do Mercado Pago');
      }

      return {
        success: true,
        redirectUrl,
        transactionId: preference.id,
        gatewayResponse: preference
      };

    } catch (error) {
      console.error('Erro ao criar URL de redirecionamento Mercado Pago:', error);
      return {
        success: false,
        error: `Erro Mercado Pago: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  async handleReturn(params: URLSearchParams): Promise<{ status: string; transactionId: string; orderId: string }> {
    const paymentId = params.get('payment_id') || '';
    const status = params.get('status') || '';
    const externalReference = params.get('external_reference') || '';
    
    return {
      status: this.mapMercadoPagoStatus(status),
      transactionId: paymentId,
      orderId: externalReference
    };
  }

  async handleNotification(payload: any): Promise<{ status: string; transactionId: string; orderId: string }> {
    const { id, topic } = payload;
    
    if (topic === 'payment') {
      const payment = await this.getPayment(id);
      return {
        status: this.mapMercadoPagoStatus(payment.status),
        transactionId: payment.id.toString(),
        orderId: payment.external_reference
      };
    }
    
    throw new Error('Tipo de notificação não suportado');
  }

  private async createPreference(data: any): Promise<any> {
    // Simulate Mercado Pago API call
    // In production, use actual Mercado Pago API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          id: `PREF_${Date.now()}`,
          init_point: `https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=PREF_${Date.now()}`,
          sandbox_init_point: `https://sandbox.mercadopago.com.br/checkout/v1/redirect?pref_id=PREF_${Date.now()}`
        });
      }, 1000);
    });
  }

  private async getPayment(paymentId: string): Promise<any> {
    // Simulate payment retrieval
    return {
      id: parseInt(paymentId),
      status: 'approved',
      external_reference: `ORDER_${Date.now()}`
    };
  }

  private getExcludedMethods(method: PaymentMethod): any[] {
    // Configure which payment methods to exclude based on selected method
    switch (method) {
      case 'credit_card':
        return [{ id: 'bolbradesco' }, { id: 'pix' }];
      case 'pix':
        return [{ id: 'visa' }, { id: 'master' }, { id: 'bolbradesco' }];
      case 'boleto':
        return [{ id: 'visa' }, { id: 'master' }, { id: 'pix' }];
      default:
        return [];
    }
  }

  private getExcludedTypes(method: PaymentMethod): any[] {
    switch (method) {
      case 'credit_card':
        return [{ id: 'ticket' }, { id: 'bank_transfer' }];
      case 'pix':
        return [{ id: 'credit_card' }, { id: 'debit_card' }, { id: 'ticket' }];
      case 'boleto':
        return [{ id: 'credit_card' }, { id: 'debit_card' }, { id: 'bank_transfer' }];
      default:
        return [];
    }
  }

  private mapMercadoPagoStatus(status: string): string {
    const statusMap: Record<string, string> = {
      'pending': 'pending',
      'approved': 'approved',
      'authorized': 'approved',
      'in_process': 'processing',
      'in_mediation': 'disputed',
      'rejected': 'declined',
      'cancelled': 'cancelled',
      'refunded': 'refunded',
      'charged_back': 'refunded'
    };
    return statusMap[status] || 'pending';
  }
}

// Payment Redirect Factory
export class PaymentRedirectFactory {
  private static services: Map<PaymentGateway, PaymentRedirectService> = new Map();

  static initialize(config: PaymentConfig) {
    if (config.pagseguro) {
      this.services.set('pagseguro', new PagSeguroRedirectService(config.pagseguro));
    }
    
    if (config.mercadopago) {
      this.services.set('mercadopago', new MercadoPagoRedirectService(config.mercadopago));
    }
  }

  static getService(gateway: PaymentGateway): PaymentRedirectService {
    const service = this.services.get(gateway);
    if (!service) {
      throw new Error(`Redirect service for ${gateway} not initialized`);
    }
    return service;
  }

  static isGatewayAvailable(gateway: PaymentGateway): boolean {
    return this.services.has(gateway);
  }

  static getAvailableGateways(): PaymentGateway[] {
    return Array.from(this.services.keys());
  }
}

// Main Payment Redirect Service
export class PaymentRedirectManager {
  static async createRedirectUrl(data: RedirectPaymentData): Promise<RedirectResponse> {
    const service = PaymentRedirectFactory.getService(data.gateway);
    return service.createRedirectUrl(data);
  }

  static async handleReturn(gateway: PaymentGateway, params: URLSearchParams): Promise<{ status: string; transactionId: string; orderId: string }> {
    const service = PaymentRedirectFactory.getService(gateway);
    return service.handleReturn(params);
  }

  static async handleNotification(gateway: PaymentGateway, payload: any): Promise<{ status: string; transactionId: string; orderId: string }> {
    const service = PaymentRedirectFactory.getService(gateway);
    return service.handleNotification(payload);
  }

  static getBestGatewayForMethod(method: PaymentMethod): PaymentGateway {
    // Logic to select the best gateway based on payment method
    switch (method) {
      case 'pix':
      case 'boleto':
        return PaymentRedirectFactory.isGatewayAvailable('pagseguro') ? 'pagseguro' : 'mercadopago';
      case 'credit_card':
      case 'debit_card':
        return PaymentRedirectFactory.isGatewayAvailable('mercadopago') ? 'mercadopago' : 'pagseguro';
      default:
        return 'mercadopago';
    }
  }
}