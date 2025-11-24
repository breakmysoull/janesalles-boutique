// Payment Gateway Services
import { 
  PaymentData, 
  PaymentResponse, 
  PaymentStatus, 
  PaymentGateway,
  PaymentConfig,
  StripePaymentIntent,
  PagSeguroTransaction,
  MercadoPagoPayment
} from '../types/payment';

// Base Gateway Interface
interface PaymentGatewayService {
  processPayment(data: PaymentData): Promise<PaymentResponse>;
  checkPaymentStatus(transactionId: string): Promise<PaymentStatus>;
  refundPayment(transactionId: string, amount?: number): Promise<boolean>;
  createWebhook(url: string): Promise<string>;
}

// Stripe Gateway Service
export class StripeGatewayService implements PaymentGatewayService {
  private config: PaymentConfig['stripe'];

  constructor(config: PaymentConfig['stripe']) {
    this.config = config;
  }

  async processPayment(data: PaymentData): Promise<PaymentResponse> {
    try {
      // Simulate Stripe API call
      const paymentIntent = await this.createPaymentIntent(data);
      
      return {
        id: paymentIntent.id,
        status: this.mapStripeStatus(paymentIntent.status),
        transactionId: paymentIntent.id,
        gatewayResponse: paymentIntent,
        amount: data.amount,
        installments: data.installments,
        fees: data.amount * 0.039, // 3.9% + R$0.39
        netAmount: data.amount * 0.961,
        paidAt: paymentIntent.status === 'succeeded' ? new Date() : undefined,
      };
    } catch (error) {
      throw new Error(`Stripe payment failed: ${error}`);
    }
  }

  async checkPaymentStatus(transactionId: string): Promise<PaymentStatus> {
    try {
      // Simulate Stripe API call to retrieve payment intent
      const paymentIntent = await this.retrievePaymentIntent(transactionId);
      return this.mapStripeStatus(paymentIntent.status);
    } catch (error) {
      console.error('Error checking Stripe payment status:', error);
      return 'pending';
    }
  }

  async refundPayment(transactionId: string, amount?: number): Promise<boolean> {
    try {
      // Simulate Stripe refund API call
      await this.createRefund(transactionId, amount);
      return true;
    } catch (error) {
      console.error('Error processing Stripe refund:', error);
      return false;
    }
  }

  async createWebhook(url: string): Promise<string> {
    // Simulate webhook creation
    return `whsec_${Math.random().toString(36).substr(2, 32)}`;
  }

  private async createPaymentIntent(data: PaymentData): Promise<StripePaymentIntent> {
    // Simulate Stripe Payment Intent creation
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      id: `pi_${Math.random().toString(36).substr(2, 24)}`,
      client_secret: `pi_${Math.random().toString(36).substr(2, 24)}_secret_${Math.random().toString(36).substr(2, 16)}`,
      status: Math.random() > 0.1 ? 'succeeded' : 'requires_payment_method',
      amount: Math.round(data.amount * 100), // Stripe uses cents
      currency: data.currency.toLowerCase(),
    };
  }

  private async retrievePaymentIntent(id: string): Promise<StripePaymentIntent> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      id,
      client_secret: `${id}_secret_${Math.random().toString(36).substr(2, 16)}`,
      status: 'succeeded',
      amount: 10000, // Example amount
      currency: 'brl',
    };
  }

  private async createRefund(paymentIntentId: string, amount?: number): Promise<void> {
    // Simulate refund creation
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  private mapStripeStatus(stripeStatus: string): PaymentStatus {
    const statusMap: Record<string, PaymentStatus> = {
      'requires_payment_method': 'pending',
      'requires_confirmation': 'pending',
      'requires_action': 'processing',
      'processing': 'processing',
      'succeeded': 'approved',
      'canceled': 'cancelled',
    };
    return statusMap[stripeStatus] || 'pending';
  }
}

// PagSeguro Gateway Service
export class PagSeguroGatewayService implements PaymentGatewayService {
  private config: PaymentConfig['pagseguro'];

  constructor(config: PaymentConfig['pagseguro']) {
    this.config = config;
  }

  async processPayment(data: PaymentData): Promise<PaymentResponse> {
    try {
      const transaction = await this.createTransaction(data);
      
      const response: PaymentResponse = {
        id: transaction.code,
        status: this.mapPagSeguroStatus(transaction.status),
        transactionId: transaction.code,
        gatewayResponse: transaction,
        amount: data.amount,
        installments: data.installments,
        fees: this.calculatePagSeguroFees(data.amount, data.method),
        netAmount: data.amount - this.calculatePagSeguroFees(data.amount, data.method),
      };

      // Add specific data for PIX and Boleto
      if (data.method === 'pix') {
        response.qrCode = this.generatePixQRCode();
        response.expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      } else if (data.method === 'boleto') {
        response.paymentUrl = `https://pagseguro.uol.com.br/checkout/payment/booklet/${transaction.code}.pdf`;
        response.barCode = this.generateBoletoBarCode();
        response.expiresAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days
      }

      return response;
    } catch (error) {
      throw new Error(`PagSeguro payment failed: ${error}`);
    }
  }

  async checkPaymentStatus(transactionId: string): Promise<PaymentStatus> {
    try {
      const transaction = await this.getTransaction(transactionId);
      return this.mapPagSeguroStatus(transaction.status);
    } catch (error) {
      console.error('Error checking PagSeguro payment status:', error);
      return 'pending';
    }
  }

  async refundPayment(transactionId: string, amount?: number): Promise<boolean> {
    try {
      await this.createRefund(transactionId, amount);
      return true;
    } catch (error) {
      console.error('Error processing PagSeguro refund:', error);
      return false;
    }
  }

  async createWebhook(url: string): Promise<string> {
    // PagSeguro webhook configuration
    return `pagseguro_webhook_${Math.random().toString(36).substr(2, 16)}`;
  }

  private async createTransaction(data: PaymentData): Promise<PagSeguroTransaction> {
    // Simulate PagSeguro API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      code: Math.random().toString(36).substr(2, 32).toUpperCase(),
      reference: data.orderId,
      type: this.getPaymentTypeCode(data.method),
      status: data.method === 'credit_card' ? (Math.random() > 0.1 ? 3 : 7) : 1, // 3=paid, 7=cancelled, 1=waiting
      date: new Date().toISOString(),
      lastEventDate: new Date().toISOString(),
      paymentMethod: {
        type: this.getPaymentMethodType(data.method),
        code: this.getPaymentMethodCode(data.method),
      },
      grossAmount: data.amount,
      discountAmount: 0,
      netAmount: data.amount - this.calculatePagSeguroFees(data.amount, data.method),
      extraAmount: 0,
      installmentCount: data.installments || 1,
    };
  }

  private async getTransaction(code: string): Promise<PagSeguroTransaction> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      code,
      reference: `order_${Date.now()}`,
      type: 1,
      status: 3, // Paid
      date: new Date().toISOString(),
      lastEventDate: new Date().toISOString(),
      paymentMethod: { type: 1, code: 101 },
      grossAmount: 100,
      discountAmount: 0,
      netAmount: 96.1,
      extraAmount: 0,
      installmentCount: 1,
    };
  }

  private async createRefund(transactionCode: string, amount?: number): Promise<void> {
    // Simulate refund creation
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  private mapPagSeguroStatus(status: number): PaymentStatus {
    const statusMap: Record<number, PaymentStatus> = {
      1: 'pending',     // Aguardando pagamento
      2: 'processing',  // Em análise
      3: 'approved',    // Paga
      4: 'approved',    // Disponível
      5: 'processing',  // Em disputa
      6: 'refunded',    // Devolvida
      7: 'cancelled',   // Cancelada
    };
    return statusMap[status] || 'pending';
  }

  private getPaymentTypeCode(method: string): number {
    const typeMap: Record<string, number> = {
      'credit_card': 1,
      'debit_card': 2,
      'pix': 11,
      'boleto': 2,
    };
    return typeMap[method] || 1;
  }

  private getPaymentMethodType(method: string): number {
    const typeMap: Record<string, number> = {
      'credit_card': 1,
      'debit_card': 2,
      'pix': 11,
      'boleto': 2,
    };
    return typeMap[method] || 1;
  }

  private getPaymentMethodCode(method: string): number {
    const codeMap: Record<string, number> = {
      'credit_card': 101, // Visa
      'debit_card': 201,
      'pix': 1101,
      'boleto': 202,
    };
    return codeMap[method] || 101;
  }

  private calculatePagSeguroFees(amount: number, method: string): number {
    const feeRates: Record<string, number> = {
      'credit_card': 0.039, // 3.9%
      'debit_card': 0.029,  // 2.9%
      'pix': 0.0099,        // 0.99%
      'boleto': 3.49,       // R$ 3,49 fixo
    };
    
    if (method === 'boleto') {
      return feeRates[method];
    }
    
    return amount * (feeRates[method] || 0.039);
  }

  private generatePixQRCode(): string {
    // Generate a mock PIX QR Code
    return `00020126580014BR.GOV.BCB.PIX0136${Math.random().toString(36).substr(2, 32)}`;
  }

  private generateBoletoBarCode(): string {
    // Generate a mock boleto bar code
    const bankCode = '237'; // Bradesco
    const dueDate = '9999'; // Days since 1997-10-07
    const amount = '0000001000'; // R$ 10.00
    const random = Math.random().toString().substr(2, 10);
    return `${bankCode}9${dueDate}${amount}${random}`;
  }
}

// Mercado Pago Gateway Service
export class MercadoPagoGatewayService implements PaymentGatewayService {
  private config: PaymentConfig['mercadopago'];

  constructor(config: PaymentConfig['mercadopago']) {
    this.config = config;
  }

  async processPayment(data: PaymentData): Promise<PaymentResponse> {
    try {
      const payment = await this.createPayment(data);
      
      const response: PaymentResponse = {
        id: payment.id.toString(),
        status: this.mapMercadoPagoStatus(payment.status),
        transactionId: payment.id.toString(),
        gatewayResponse: payment,
        amount: data.amount,
        installments: data.installments,
        fees: this.calculateMercadoPagoFees(data.amount, data.method),
        netAmount: payment.net_received_amount,
        paidAt: payment.date_approved ? new Date(payment.date_approved) : undefined,
      };

      // Add specific data for PIX
      if (data.method === 'pix') {
        response.qrCode = this.generatePixQRCode();
        response.expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      }

      return response;
    } catch (error) {
      throw new Error(`Mercado Pago payment failed: ${error}`);
    }
  }

  async checkPaymentStatus(transactionId: string): Promise<PaymentStatus> {
    try {
      const payment = await this.getPayment(transactionId);
      return this.mapMercadoPagoStatus(payment.status);
    } catch (error) {
      console.error('Error checking Mercado Pago payment status:', error);
      return 'pending';
    }
  }

  async refundPayment(transactionId: string, amount?: number): Promise<boolean> {
    try {
      await this.createRefund(transactionId, amount);
      return true;
    } catch (error) {
      console.error('Error processing Mercado Pago refund:', error);
      return false;
    }
  }

  async createWebhook(url: string): Promise<string> {
    // Mercado Pago webhook configuration
    return `mp_webhook_${Math.random().toString(36).substr(2, 16)}`;
  }

  private async createPayment(data: PaymentData): Promise<MercadoPagoPayment> {
    // Simulate Mercado Pago API call
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const isApproved = Math.random() > 0.1;
    
    return {
      id: Math.floor(Math.random() * 1000000000),
      status: isApproved ? 'approved' : 'rejected',
      status_detail: isApproved ? 'accredited' : 'cc_rejected_other_reason',
      operation_type: 'regular_payment',
      date_created: new Date().toISOString(),
      date_approved: isApproved ? new Date().toISOString() : undefined,
      money_release_date: isApproved ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : undefined,
      currency_id: 'BRL',
      transaction_amount: data.amount,
      net_received_amount: data.amount - this.calculateMercadoPagoFees(data.amount, data.method),
      total_paid_amount: data.amount,
      installments: data.installments || 1,
      payment_method_id: this.getPaymentMethodId(data.method),
      payment_type_id: this.getPaymentTypeId(data.method),
    };
  }

  private async getPayment(id: string): Promise<MercadoPagoPayment> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      id: parseInt(id),
      status: 'approved',
      status_detail: 'accredited',
      operation_type: 'regular_payment',
      date_created: new Date().toISOString(),
      date_approved: new Date().toISOString(),
      currency_id: 'BRL',
      transaction_amount: 100,
      net_received_amount: 96.1,
      total_paid_amount: 100,
      installments: 1,
      payment_method_id: 'visa',
      payment_type_id: 'credit_card',
    };
  }

  private async createRefund(paymentId: string, amount?: number): Promise<void> {
    // Simulate refund creation
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  private mapMercadoPagoStatus(status: string): PaymentStatus {
    const statusMap: Record<string, PaymentStatus> = {
      'pending': 'pending',
      'approved': 'approved',
      'authorized': 'approved',
      'in_process': 'processing',
      'in_mediation': 'processing',
      'rejected': 'declined',
      'cancelled': 'cancelled',
      'refunded': 'refunded',
      'charged_back': 'refunded',
    };
    return statusMap[status] || 'pending';
  }

  private getPaymentMethodId(method: string): string {
    const methodMap: Record<string, string> = {
      'credit_card': 'visa',
      'debit_card': 'debvisa',
      'pix': 'pix',
      'boleto': 'bolbradesco',
    };
    return methodMap[method] || 'visa';
  }

  private getPaymentTypeId(method: string): string {
    const typeMap: Record<string, string> = {
      'credit_card': 'credit_card',
      'debit_card': 'debit_card',
      'pix': 'bank_transfer',
      'boleto': 'ticket',
    };
    return typeMap[method] || 'credit_card';
  }

  private calculateMercadoPagoFees(amount: number, method: string): number {
    const feeRates: Record<string, number> = {
      'credit_card': 0.0499, // 4.99%
      'debit_card': 0.0399,  // 3.99%
      'pix': 0.0099,         // 0.99%
      'boleto': 3.49,        // R$ 3,49 fixo
    };
    
    if (method === 'boleto') {
      return feeRates[method];
    }
    
    return amount * (feeRates[method] || 0.0499);
  }

  private generatePixQRCode(): string {
    // Generate a mock PIX QR Code
    return `00020126580014BR.GOV.BCB.PIX0136${Math.random().toString(36).substr(2, 32)}`;
  }
}

// Gateway Factory
export class PaymentGatewayFactory {
  private static gateways: Map<PaymentGateway, PaymentGatewayService> = new Map();

  static initialize(config: PaymentConfig) {
    if (config.stripe) {
      this.gateways.set('stripe', new StripeGatewayService(config.stripe));
    }
    
    if (config.pagseguro) {
      this.gateways.set('pagseguro', new PagSeguroGatewayService(config.pagseguro));
    }
    
    if (config.mercadopago) {
      this.gateways.set('mercadopago', new MercadoPagoGatewayService(config.mercadopago));
    }
  }

  static getGateway(gateway: PaymentGateway): PaymentGatewayService {
    const service = this.gateways.get(gateway);
    if (!service) {
      throw new Error(`Gateway ${gateway} not initialized`);
    }
    return service;
  }

  static isGatewayAvailable(gateway: PaymentGateway): boolean {
    return this.gateways.has(gateway);
  }

  static getAvailableGateways(): PaymentGateway[] {
    return Array.from(this.gateways.keys());
  }
}

// Payment Service - Main interface for processing payments
export class PaymentService {
  static async processPayment(data: PaymentData): Promise<PaymentResponse> {
    const gateway = PaymentGatewayFactory.getGateway(data.gateway);
    return gateway.processPayment(data);
  }

  static async checkPaymentStatus(gateway: PaymentGateway, transactionId: string): Promise<PaymentStatus> {
    const gatewayService = PaymentGatewayFactory.getGateway(gateway);
    return gatewayService.checkPaymentStatus(transactionId);
  }

  static async refundPayment(gateway: PaymentGateway, transactionId: string, amount?: number): Promise<boolean> {
    const gatewayService = PaymentGatewayFactory.getGateway(gateway);
    return gatewayService.refundPayment(transactionId, amount);
  }

  static getBestGatewayForMethod(method: string): PaymentGateway {
    // Logic to select the best gateway based on payment method
    switch (method) {
      case 'pix':
      case 'boleto':
        return 'pagseguro'; // PagSeguro has good PIX and Boleto support
      case 'credit_card':
      case 'debit_card':
        return 'stripe'; // Stripe has excellent card processing
      default:
        return 'mercadopago'; // Mercado Pago as fallback
    }
  }
}