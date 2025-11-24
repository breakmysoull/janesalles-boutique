import { CartItem, AbandonedCart, CartEvent } from '@/types/cart';

// Configurações do sistema de carrinho abandonado
export const ABANDONED_CART_CONFIG = {
  ABANDONMENT_TIME: 30, // minutos
  REMINDER_INTERVALS: [60, 1440, 4320], // 1 hora, 1 dia, 3 dias (em minutos)
  MAX_REMINDERS: 3,
  RECOVERY_WINDOW: 10080, // 7 dias em minutos
};

// Interface para dados de email marketing
export interface AbandonedCartEmail {
  to: string;
  subject: string;
  template: 'first_reminder' | 'second_reminder' | 'final_reminder';
  data: {
    customerName?: string;
    items: CartItem[];
    totalValue: number;
    recoveryLink: string;
    discountCode?: string;
  };
}

// Classe para gerenciar carrinho abandonado
export class AbandonedCartManager {
  private static instance: AbandonedCartManager;
  private abandonedCarts: Map<string, AbandonedCart> = new Map();
  private reminderTimers: Map<string, NodeJS.Timeout[]> = new Map();

  static getInstance(): AbandonedCartManager {
    if (!AbandonedCartManager.instance) {
      AbandonedCartManager.instance = new AbandonedCartManager();
    }
    return AbandonedCartManager.instance;
  }

  // Detectar carrinho abandonado
  detectAbandonedCart(sessionId: string, items: CartItem[], userEmail?: string): AbandonedCart | null {
    if (items.length === 0) return null;

    const now = new Date();
    const existingCart = this.abandonedCarts.get(sessionId);

    // Se já existe um carrinho abandonado, atualizar
    if (existingCart) {
      existingCart.items = items;
      existingCart.lastUpdated = now;
      existingCart.totalValue = this.calculateTotalValue(items);
      return existingCart;
    }

    // Criar novo carrinho abandonado
    const abandonedCart: AbandonedCart = {
      id: sessionId,
      email: userEmail,
      items,
      createdAt: now,
      lastUpdated: now,
      remindersSent: 0,
      recovered: false,
      totalValue: this.calculateTotalValue(items),
    };

    this.abandonedCarts.set(sessionId, abandonedCart);
    this.scheduleReminders(abandonedCart);

    return abandonedCart;
  }

  // Marcar carrinho como recuperado
  markAsRecovered(sessionId: string): void {
    const cart = this.abandonedCarts.get(sessionId);
    if (cart) {
      cart.recovered = true;
      cart.recoveredAt = new Date();
      this.clearReminders(sessionId);
    }
  }

  // Agendar lembretes de email
  private scheduleReminders(cart: AbandonedCart): void {
    if (!cart.email) return; // Não pode enviar email sem endereço

    const timers: NodeJS.Timeout[] = [];

    ABANDONED_CART_CONFIG.REMINDER_INTERVALS.forEach((interval, index) => {
      const timer = setTimeout(() => {
        this.sendReminderEmail(cart, index + 1);
      }, interval * 60 * 1000); // Converter minutos para milissegundos

      timers.push(timer);
    });

    this.reminderTimers.set(cart.id, timers);
  }

  // Limpar lembretes agendados
  private clearReminders(sessionId: string): void {
    const timers = this.reminderTimers.get(sessionId);
    if (timers) {
      timers.forEach(timer => clearTimeout(timer));
      this.reminderTimers.delete(sessionId);
    }
  }

  // Enviar email de lembrete
  private async sendReminderEmail(cart: AbandonedCart, reminderNumber: number): Promise<void> {
    if (cart.recovered || cart.remindersSent >= ABANDONED_CART_CONFIG.MAX_REMINDERS) {
      return;
    }

    const emailData: AbandonedCartEmail = {
      to: cart.email!,
      subject: this.getEmailSubject(reminderNumber),
      template: this.getEmailTemplate(reminderNumber),
      data: {
        items: cart.items,
        totalValue: cart.totalValue,
        recoveryLink: this.generateRecoveryLink(cart.id),
        discountCode: this.generateDiscountCode(reminderNumber),
      },
    };

    try {
      await this.sendEmail(emailData);
      cart.remindersSent++;
      
      // Log do evento
      console.log(`Lembrete ${reminderNumber} enviado para carrinho ${cart.id}`);
    } catch (error) {
      console.error('Erro ao enviar email de carrinho abandonado:', error);
    }
  }

  // Gerar link de recuperação
  private generateRecoveryLink(cartId: string): string {
    const baseUrl = window.location.origin;
    return `${baseUrl}/carrinho?recover=${cartId}`;
  }

  // Gerar código de desconto baseado no número do lembrete
  private generateDiscountCode(reminderNumber: number): string {
    const codes = ['VOLTA5', 'VOLTA10', 'VOLTA15'];
    return codes[reminderNumber - 1] || 'VOLTA5';
  }

  // Obter assunto do email
  private getEmailSubject(reminderNumber: number): string {
    const subjects = [
      'Você esqueceu alguns itens no seu carrinho 🛒',
      'Seus itens ainda estão te esperando! 💝',
      'Última chance! Finalize sua compra com desconto 🎁',
    ];
    return subjects[reminderNumber - 1] || subjects[0];
  }

  // Obter template do email
  private getEmailTemplate(reminderNumber: number): 'first_reminder' | 'second_reminder' | 'final_reminder' {
    const templates: ('first_reminder' | 'second_reminder' | 'final_reminder')[] = [
      'first_reminder',
      'second_reminder',
      'final_reminder',
    ];
    return templates[reminderNumber - 1] || 'first_reminder';
  }

  // Simular envio de email (substituir por serviço real)
  private async sendEmail(emailData: AbandonedCartEmail): Promise<void> {
    // Aqui você integraria com um serviço de email como:
    // - SendGrid
    // - Mailgun
    // - Amazon SES
    // - Resend
    
    console.log('📧 Email de carrinho abandonado:', {
      to: emailData.to,
      subject: emailData.subject,
      template: emailData.template,
      items: emailData.data.items.length,
      totalValue: emailData.data.totalValue,
      discountCode: emailData.data.discountCode,
    });

    // Simular delay de envio
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Calcular valor total do carrinho
  private calculateTotalValue(items: CartItem[]): number {
    return items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }

  // Recuperar carrinho por ID
  recoverCart(cartId: string): AbandonedCart | null {
    return this.abandonedCarts.get(cartId) || null;
  }

  // Obter estatísticas de carrinho abandonado
  getStatistics(): {
    totalAbandoned: number;
    totalRecovered: number;
    recoveryRate: number;
    totalValue: number;
    recoveredValue: number;
  } {
    const carts = Array.from(this.abandonedCarts.values());
    const totalAbandoned = carts.length;
    const recovered = carts.filter(cart => cart.recovered);
    const totalRecovered = recovered.length;
    const recoveryRate = totalAbandoned > 0 ? (totalRecovered / totalAbandoned) * 100 : 0;
    
    const totalValue = carts.reduce((sum, cart) => sum + cart.totalValue, 0);
    const recoveredValue = recovered.reduce((sum, cart) => sum + cart.totalValue, 0);

    return {
      totalAbandoned,
      totalRecovered,
      recoveryRate,
      totalValue,
      recoveredValue,
    };
  }

  // Limpar carrinhos antigos
  cleanupOldCarts(): void {
    const now = new Date();
    const cutoffTime = new Date(now.getTime() - ABANDONED_CART_CONFIG.RECOVERY_WINDOW * 60 * 1000);

    for (const [sessionId, cart] of this.abandonedCarts.entries()) {
      if (cart.createdAt < cutoffTime) {
        this.clearReminders(sessionId);
        this.abandonedCarts.delete(sessionId);
      }
    }
  }
}

// Instância singleton
export const abandonedCartManager = AbandonedCartManager.getInstance();

// Hook para usar o sistema de carrinho abandonado
export function useAbandonedCart() {
  return {
    detectAbandonedCart: (sessionId: string, items: CartItem[], userEmail?: string) =>
      abandonedCartManager.detectAbandonedCart(sessionId, items, userEmail),
    
    markAsRecovered: (sessionId: string) =>
      abandonedCartManager.markAsRecovered(sessionId),
    
    recoverCart: (cartId: string) =>
      abandonedCartManager.recoverCart(cartId),
    
    getStatistics: () =>
      abandonedCartManager.getStatistics(),
    
    cleanupOldCarts: () =>
      abandonedCartManager.cleanupOldCarts(),
  };
}