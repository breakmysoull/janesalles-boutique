import { PaymentStatus, PaymentMethod } from '@/components/payment/PaymentStatusTracker';

export interface WebhookPayload {
  transactionId: string;
  orderId: string;
  status: PaymentStatus;
  method: PaymentMethod;
  amount: number;
  timestamp: string;
  confirmationCode?: string;
  errorCode?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

export interface WebhookResponse {
  success: boolean;
  message: string;
  data?: any;
}

class PaymentWebhookService {
  private webhookUrl: string;
  private listeners: Map<string, (payload: WebhookPayload) => void> = new Map();

  constructor(webhookUrl: string = '/api/webhooks/payment') {
    this.webhookUrl = webhookUrl;
  }

  // Simular webhook de PIX
  async simulatePixWebhook(
    transactionId: string, 
    orderId: string, 
    amount: number,
    delay: number = 2000
  ): Promise<WebhookResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // 85% de chance de sucesso para PIX
        const isSuccess = Math.random() > 0.15;
        
        const payload: WebhookPayload = {
          transactionId,
          orderId,
          status: isSuccess ? 'confirmed' : 'failed',
          method: 'pix',
          amount,
          timestamp: new Date().toISOString(),
          confirmationCode: isSuccess ? `PIX-${Math.random().toString(36).substr(2, 9).toUpperCase()}` : undefined,
          errorCode: !isSuccess ? 'PIX_TIMEOUT' : undefined,
          errorMessage: !isSuccess ? 'Tempo limite excedido para confirmação PIX' : undefined,
          metadata: {
            pixKey: 'exemplo@email.com',
            bank: 'Banco Simulado',
            endToEndId: `E${Date.now()}${Math.random().toString(36).substr(2, 9)}`
          }
        };

        this.processWebhook(payload);
        
        resolve({
          success: isSuccess,
          message: isSuccess ? 'PIX confirmado com sucesso' : 'Falha na confirmação do PIX',
          data: payload
        });
      }, delay);
    });
  }

  // Simular webhook de Cartão de Crédito
  async simulateCreditCardWebhook(
    transactionId: string, 
    orderId: string, 
    amount: number,
    installments: number = 1,
    delay: number = 3000
  ): Promise<WebhookResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // 90% de chance de sucesso para cartão
        const isSuccess = Math.random() > 0.10;
        
        const payload: WebhookPayload = {
          transactionId,
          orderId,
          status: isSuccess ? 'confirmed' : 'failed',
          method: 'credit_card',
          amount,
          timestamp: new Date().toISOString(),
          confirmationCode: isSuccess ? `CC-${Math.random().toString(36).substr(2, 9).toUpperCase()}` : undefined,
          errorCode: !isSuccess ? this.getRandomCreditCardError() : undefined,
          errorMessage: !isSuccess ? this.getCreditCardErrorMessage() : undefined,
          metadata: {
            installments,
            authorizationCode: isSuccess ? Math.random().toString(36).substr(2, 6).toUpperCase() : undefined,
            acquirer: 'Simulado Acquirer',
            cardBrand: 'visa',
            lastFourDigits: '1234'
          }
        };

        this.processWebhook(payload);
        
        resolve({
          success: isSuccess,
          message: isSuccess ? 'Cartão aprovado com sucesso' : 'Cartão recusado',
          data: payload
        });
      }, delay);
    });
  }

  // Simular webhook de Boleto
  async simulateBoletoWebhook(
    transactionId: string, 
    orderId: string, 
    amount: number,
    delay: number = 5000
  ): Promise<WebhookResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // 70% de chance de sucesso para boleto (menor taxa devido ao tempo)
        const isSuccess = Math.random() > 0.30;
        
        const payload: WebhookPayload = {
          transactionId,
          orderId,
          status: isSuccess ? 'confirmed' : 'expired',
          method: 'boleto',
          amount,
          timestamp: new Date().toISOString(),
          confirmationCode: isSuccess ? `BOL-${Math.random().toString(36).substr(2, 9).toUpperCase()}` : undefined,
          errorCode: !isSuccess ? 'BOLETO_EXPIRED' : undefined,
          errorMessage: !isSuccess ? 'Boleto não foi pago dentro do prazo' : undefined,
          metadata: {
            boletoNumber: `${Date.now()}${Math.random().toString().substr(2, 4)}`,
            bank: 'Banco Simulado',
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
            barcode: this.generateBarcodeNumber()
          }
        };

        this.processWebhook(payload);
        
        resolve({
          success: isSuccess,
          message: isSuccess ? 'Boleto pago com sucesso' : 'Boleto expirado',
          data: payload
        });
      }, delay);
    });
  }

  // Simular múltiplas tentativas de pagamento
  async simulateRetryPayment(
    transactionId: string,
    orderId: string,
    method: PaymentMethod,
    amount: number,
    maxRetries: number = 3
  ): Promise<WebhookResponse> {
    let attempt = 0;
    
    const tryPayment = async (): Promise<WebhookResponse> => {
      attempt++;
      
      let result: WebhookResponse;
      
      switch (method) {
        case 'pix':
          result = await this.simulatePixWebhook(transactionId, orderId, amount, 1000);
          break;
        case 'credit_card':
          result = await this.simulateCreditCardWebhook(transactionId, orderId, amount, 1, 1500);
          break;
        case 'boleto':
          result = await this.simulateBoletoWebhook(transactionId, orderId, amount, 2000);
          break;
        default:
          throw new Error('Método de pagamento não suportado');
      }
      
      if (!result.success && attempt < maxRetries) {
        console.log(`Tentativa ${attempt} falhou, tentando novamente...`);
        return tryPayment();
      }
      
      return result;
    };
    
    return tryPayment();
  }

  // Registrar listener para webhooks
  onWebhook(transactionId: string, callback: (payload: WebhookPayload) => void): void {
    this.listeners.set(transactionId, callback);
  }

  // Remover listener
  removeWebhookListener(transactionId: string): void {
    this.listeners.delete(transactionId);
  }

  // Processar webhook recebido
  private processWebhook(payload: WebhookPayload): void {
    console.log('Webhook recebido:', payload);
    
    // Notificar listener específico
    const listener = this.listeners.get(payload.transactionId);
    if (listener) {
      listener(payload);
    }
    
    // Notificar listeners globais
    const globalListener = this.listeners.get('*');
    if (globalListener) {
      globalListener(payload);
    }
    
    // Simular persistência no localStorage
    this.saveWebhookToStorage(payload);
  }

  // Salvar webhook no localStorage para simulação
  private saveWebhookToStorage(payload: WebhookPayload): void {
    try {
      const webhooks = JSON.parse(localStorage.getItem('payment_webhooks') || '[]');
      webhooks.push(payload);
      
      // Manter apenas os últimos 50 webhooks
      if (webhooks.length > 50) {
        webhooks.splice(0, webhooks.length - 50);
      }
      
      localStorage.setItem('payment_webhooks', JSON.stringify(webhooks));
    } catch (error) {
      console.error('Erro ao salvar webhook:', error);
    }
  }

  // Buscar webhooks salvos
  getStoredWebhooks(transactionId?: string): WebhookPayload[] {
    try {
      const webhooks = JSON.parse(localStorage.getItem('payment_webhooks') || '[]');
      
      if (transactionId) {
        return webhooks.filter((w: WebhookPayload) => w.transactionId === transactionId);
      }
      
      return webhooks;
    } catch (error) {
      console.error('Erro ao buscar webhooks:', error);
      return [];
    }
  }

  // Limpar webhooks salvos
  clearStoredWebhooks(): void {
    localStorage.removeItem('payment_webhooks');
  }

  // Gerar código de barras simulado
  private generateBarcodeNumber(): string {
    const bankCode = '001'; // Código do banco
    const currency = '9'; // Real
    const dueDate = Math.floor(Date.now() / 1000).toString().substr(-4);
    const amount = Math.floor(Math.random() * 100000).toString().padStart(10, '0');
    const randomDigits = Math.random().toString().substr(2, 10);
    
    return `${bankCode}${currency}${dueDate}${amount}${randomDigits}`;
  }

  // Gerar erro aleatório de cartão de crédito
  private getRandomCreditCardError(): string {
    const errors = [
      'INSUFFICIENT_FUNDS',
      'CARD_EXPIRED',
      'INVALID_CVV',
      'CARD_BLOCKED',
      'LIMIT_EXCEEDED',
      'ISSUER_UNAVAILABLE'
    ];
    
    return errors[Math.floor(Math.random() * errors.length)];
  }

  // Obter mensagem de erro do cartão
  private getCreditCardErrorMessage(): string {
    const messages = [
      'Saldo insuficiente',
      'Cartão expirado',
      'CVV inválido',
      'Cartão bloqueado',
      'Limite excedido',
      'Emissor indisponível'
    ];
    
    return messages[Math.floor(Math.random() * messages.length)];
  }

  // Simular webhook de status intermediário
  async simulateStatusUpdate(
    transactionId: string,
    orderId: string,
    method: PaymentMethod,
    status: PaymentStatus,
    delay: number = 1000
  ): Promise<void> {
    setTimeout(() => {
      const payload: WebhookPayload = {
        transactionId,
        orderId,
        status,
        method,
        amount: 0, // Não relevante para updates de status
        timestamp: new Date().toISOString(),
        metadata: {
          statusUpdate: true,
          previousStatus: 'pending'
        }
      };
      
      this.processWebhook(payload);
    }, delay);
  }

  // Simular fluxo completo de pagamento
  async simulateCompletePaymentFlow(
    transactionId: string,
    orderId: string,
    method: PaymentMethod,
    amount: number
  ): Promise<void> {
    // Status: processing
    await this.simulateStatusUpdate(transactionId, orderId, method, 'processing', 500);
    
    // Status: waiting_confirmation
    await this.simulateStatusUpdate(transactionId, orderId, method, 'waiting_confirmation', 1500);
    
    // Status final baseado no método
    switch (method) {
      case 'pix':
        await this.simulatePixWebhook(transactionId, orderId, amount, 3000);
        break;
      case 'credit_card':
        await this.simulateCreditCardWebhook(transactionId, orderId, amount, 1, 4000);
        break;
      case 'boleto':
        await this.simulateBoletoWebhook(transactionId, orderId, amount, 6000);
        break;
    }
  }
}

// Instância singleton do serviço
export const paymentWebhookService = new PaymentWebhookService();

// Utilitários para testes
export const webhookTestUtils = {
  // Simular webhook instantâneo para testes
  instantWebhook: (
    transactionId: string,
    orderId: string,
    method: PaymentMethod,
    amount: number,
    success: boolean = true
  ): WebhookPayload => {
    return {
      transactionId,
      orderId,
      status: success ? 'confirmed' : 'failed',
      method,
      amount,
      timestamp: new Date().toISOString(),
      confirmationCode: success ? `TEST-${Math.random().toString(36).substr(2, 9).toUpperCase()}` : undefined,
      errorCode: !success ? 'TEST_ERROR' : undefined,
      errorMessage: !success ? 'Erro simulado para teste' : undefined,
      metadata: {
        test: true,
        environment: 'simulation'
      }
    };
  },

  // Gerar múltiplos webhooks para teste de stress
  generateMultipleWebhooks: (count: number): WebhookPayload[] => {
    const webhooks: WebhookPayload[] = [];
    const methods: PaymentMethod[] = ['pix', 'credit_card', 'boleto'];
    const statuses: PaymentStatus[] = ['confirmed', 'failed', 'expired'];
    
    for (let i = 0; i < count; i++) {
      webhooks.push({
        transactionId: `test-${i}`,
        orderId: `order-${i}`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        method: methods[Math.floor(Math.random() * methods.length)],
        amount: Math.random() * 1000,
        timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        confirmationCode: `TEST-${i}`,
        metadata: { test: true, batch: true }
      });
    }
    
    return webhooks;
  }
};

export default PaymentWebhookService;