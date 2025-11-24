import { 
  NotificationRequest, 
  NotificationResponse, 
  NotificationTemplate,
  NotificationChannel,
  NotificationContent,
  NotificationProvider,
  NotificationLog,
  NotificationStats,
  NotificationService as INotificationService
} from '@/types/notification';

// Mock email service (in production, use services like SendGrid, AWS SES, etc.)
class EmailProvider {
  private config: Record<string, any>;

  constructor(config: Record<string, any>) {
    this.config = config;
  }

  async send(to: string, subject: string, content: string, html?: string): Promise<{ id: string; status: string }> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock successful send
    console.log('📧 Email sent:', { to, subject, content: content.substring(0, 100) + '...' });
    
    return {
      id: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: 'sent'
    };
  }
}

// Mock SMS service (in production, use services like Twilio, AWS SNS, etc.)
class SMSProvider {
  private config: Record<string, any>;

  constructor(config: Record<string, any>) {
    this.config = config;
  }

  async send(to: string, message: string): Promise<{ id: string; status: string }> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock successful send
    console.log('📱 SMS sent:', { to, message: message.substring(0, 50) + '...' });
    
    return {
      id: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: 'sent'
    };
  }
}

// Mock WhatsApp service
class WhatsAppProvider {
  private config: Record<string, any>;

  constructor(config: Record<string, any>) {
    this.config = config;
  }

  async send(to: string, message: string): Promise<{ id: string; status: string }> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Mock successful send
    console.log('💬 WhatsApp sent:', { to, message: message.substring(0, 50) + '...' });
    
    return {
      id: `whatsapp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: 'sent'
    };
  }
}

export class NotificationService implements INotificationService {
  private providers: Map<NotificationChannel, any> = new Map();
  private notifications: Map<string, NotificationResponse> = new Map();
  private logs: Map<string, NotificationLog[]> = new Map();
  private templates: Map<string, NotificationTemplate> = new Map();

  constructor() {
    this.initializeProviders();
    this.initializeTemplates();
  }

  private initializeProviders(): void {
    // Initialize default providers (mock implementations for demo)
    this.providers.set('email', {
      id: 'email',
      name: 'Email Provider',
      type: 'email',
      config: {
        apiKey: 'demo-key',
        apiUrl: 'https://api.emailprovider.com',
        fromEmail: 'noreply@plusgospel.com',
        fromName: 'PlusGospel Boutique',
      },
      isActive: true,
      rateLimit: {
        maxRequests: 100,
        windowMs: 60000, // 1 minute
      },
    });

    this.providers.set('sms', {
      id: 'sms',
      name: 'SMS Provider',
      type: 'sms',
      config: {
        apiKey: 'demo-key',
        apiUrl: 'https://api.smsprovider.com',
        fromNumber: '+5511999999999',
      },
      isActive: true,
      rateLimit: {
        maxRequests: 50,
        windowMs: 60000, // 1 minute
      },
    });

    this.providers.set('whatsapp', {
      id: 'whatsapp',
      name: 'WhatsApp Provider',
      type: 'whatsapp',
      config: {
        apiKey: 'demo-key',
        apiUrl: 'https://api.whatsapp.com',
        fromNumber: '+5511999999999',
      },
      isActive: false, // Disabled by default
      rateLimit: {
        maxRequests: 30,
        windowMs: 60000, // 1 minute
      },
    });
  }

  private initializeTemplates() {
    const defaultTemplates = [
      {
        id: 'order_confirmation_email',
        type: 'order_confirmation' as const,
        channel: 'email' as const,
        subject: 'Pedido Confirmado - #{orderNumber}',
        content: `Olá {{customerName}},

Seu pedido foi confirmado com sucesso!

Número do Pedido: {{orderNumber}}
Data: {{orderDate}}
Total: {{orderTotal}}

Itens:
{{#items}}
- {{name}} ({{quantity}}x) - {{price}}
{{/items}}

Obrigado por escolher a Plus Gospel Boutique!`,
        htmlContent: `
<h2>Pedido Confirmado</h2>
<p>Olá <strong>{{customerName}}</strong>,</p>
<p>Seu pedido foi confirmado com sucesso!</p>
<div style="background: #f5f5f5; padding: 20px; margin: 20px 0;">
  <p><strong>Número do Pedido:</strong> {{orderNumber}}</p>
  <p><strong>Data:</strong> {{orderDate}}</p>
  <p><strong>Total:</strong> {{orderTotal}}</p>
</div>
<h3>Itens do Pedido:</h3>
<ul>
{{#items}}
  <li>{{name}} ({{quantity}}x) - {{price}}</li>
{{/items}}
</ul>
<p>Obrigado por escolher a Plus Gospel Boutique!</p>`,
        variables: ['customerName', 'orderNumber', 'orderDate', 'orderTotal', 'items']
      },
      {
        id: 'order_shipped_email',
        type: 'order_shipped' as const,
        channel: 'email' as const,
        subject: 'Pedido Enviado - #{orderNumber}',
        content: `Olá {{customerName}},

Seu pedido foi enviado!

Número do Pedido: {{orderNumber}}
Código de Rastreamento: {{trackingCode}}
Transportadora: {{carrier}}
Previsão de Entrega: {{estimatedDelivery}}

Você pode acompanhar o status da entrega através do código de rastreamento.

Obrigado por escolher a Plus Gospel Boutique!`,
        variables: ['customerName', 'orderNumber', 'trackingCode', 'carrier', 'estimatedDelivery']
      },
      {
        id: 'order_delivered_sms',
        type: 'order_delivered' as const,
        channel: 'sms' as const,
        subject: '',
        content: `Plus Gospel: Seu pedido #{{orderNumber}} foi entregue! Obrigado pela preferência. 📦✨`,
        variables: ['orderNumber']
      }
    ];

    defaultTemplates.forEach(template => {
      this.templates.set(`${template.type}_${template.channel}`, {
        ...template,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      } as NotificationTemplate);
    });
  }

  async sendNotification(request: NotificationRequest): Promise<NotificationResponse> {
    const response: NotificationResponse = {
      id: request.id,
      status: 'pending',
      metadata: request.metadata
    };

    try {
      const provider = this.providers.get(request.channel);
      if (!provider) {
        throw new Error(`Provider not found for channel: ${request.channel}`);
      }

      let result;
      
      switch (request.channel) {
        case 'email':
          if (!request.recipient.email) {
            throw new Error('Email address is required for email notifications');
          }
          result = await provider.send(
            request.recipient.email,
            request.content.subject,
            request.content.message,
            request.content.html
          );
          break;
          
        case 'sms':
        case 'whatsapp':
          if (!request.recipient.phone) {
            throw new Error('Phone number is required for SMS/WhatsApp notifications');
          }
          result = await provider.send(
            request.recipient.phone,
            request.content.message
          );
          break;
          
        default:
          throw new Error(`Unsupported channel: ${request.channel}`);
      }

      response.status = 'sent';
      response.sentAt = new Date();
      response.externalId = result.id;
      
      // Simulate delivery confirmation after a delay
      setTimeout(() => {
        response.status = 'delivered';
        response.deliveredAt = new Date();
        this.notifications.set(request.id, { ...response });
      }, 2000 + Math.random() * 3000);

    } catch (error) {
      response.status = 'failed';
      response.failureReason = error instanceof Error ? error.message : 'Unknown error';
      
      this.addLog(request.id, {
        id: `log_${Date.now()}`,
        notificationId: request.id,
        status: 'failed',
        timestamp: new Date(),
        error: response.failureReason
      });
    }

    this.notifications.set(request.id, response);
    
    this.addLog(request.id, {
      id: `log_${Date.now()}`,
      notificationId: request.id,
      status: response.status,
      timestamp: new Date(),
      message: `Notification ${response.status}`
    });

    return response;
  }

  async getNotificationStatus(id: string): Promise<NotificationResponse> {
    const notification = this.notifications.get(id);
    if (!notification) {
      throw new Error(`Notification not found: ${id}`);
    }
    return notification;
  }

  async cancelNotification(id: string): Promise<boolean> {
    const notification = this.notifications.get(id);
    if (!notification) {
      return false;
    }

    if (notification.status === 'pending') {
      notification.status = 'cancelled';
      this.notifications.set(id, notification);
      
      this.addLog(id, {
        id: `log_${Date.now()}`,
        notificationId: id,
        status: 'cancelled',
        timestamp: new Date(),
        message: 'Notification cancelled'
      });
      
      return true;
    }

    return false;
  }

  async getNotificationLogs(notificationId: string): Promise<NotificationLog[]> {
    return this.logs.get(notificationId) || [];
  }

  async getStats(dateRange?: { start: Date; end: Date }): Promise<NotificationStats> {
    const notifications = Array.from(this.notifications.values());
    
    let filteredNotifications = notifications;
    if (dateRange) {
      filteredNotifications = notifications.filter(n => {
        const createdAt = n.sentAt || new Date();
        return createdAt >= dateRange.start && createdAt <= dateRange.end;
      });
    }

    const stats: NotificationStats = {
      total: filteredNotifications.length,
      sent: filteredNotifications.filter(n => ['sent', 'delivered'].includes(n.status)).length,
      delivered: filteredNotifications.filter(n => n.status === 'delivered').length,
      failed: filteredNotifications.filter(n => n.status === 'failed').length,
      pending: filteredNotifications.filter(n => n.status === 'pending').length,
      byChannel: {
        email: 0,
        sms: 0,
        push: 0,
        whatsapp: 0
      },
      byTemplate: {
        order_confirmation: 0,
        payment_confirmed: 0,
        order_shipped: 0,
        order_delivered: 0,
        order_cancelled: 0,
        return_requested: 0,
        return_approved: 0,
        return_rejected: 0
      },
      successRate: 0,
      averageDeliveryTime: 0
    };

    // Calculate success rate
    if (stats.total > 0) {
      stats.successRate = (stats.delivered / stats.total) * 100;
    }

    // Calculate average delivery time
    const deliveredNotifications = filteredNotifications.filter(n => 
      n.status === 'delivered' && n.sentAt && n.deliveredAt
    );
    
    if (deliveredNotifications.length > 0) {
      const totalDeliveryTime = deliveredNotifications.reduce((sum, n) => {
        const deliveryTime = n.deliveredAt!.getTime() - n.sentAt!.getTime();
        return sum + deliveryTime;
      }, 0);
      
      stats.averageDeliveryTime = totalDeliveryTime / deliveredNotifications.length / 1000; // in seconds
    }

    return stats;
  }

  async validateTemplate(template: NotificationTemplate): Promise<boolean> {
    // Basic validation
    if (!template.subject && template.channel === 'email') {
      return false;
    }
    
    if (!template.content) {
      return false;
    }

    // Validate template variables
    const variableRegex = /\{\{(\w+)\}\}/g;
    const matches = template.content.match(variableRegex);
    
    if (matches) {
      const usedVariables = matches.map(match => match.replace(/\{\{|\}\}/g, ''));
      const missingVariables = usedVariables.filter(variable => 
        !template.variables.includes(variable)
      );
      
      if (missingVariables.length > 0) {
        console.warn('Missing template variables:', missingVariables);
        return false;
      }
    }

    return true;
  }

  async renderTemplate(templateId: string, variables: Record<string, any>): Promise<NotificationContent> {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }

    let subject = template.subject;
    let content = template.content;
    let html = template.htmlContent;

    // Replace variables
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      subject = subject.replace(regex, String(value));
      content = content.replace(regex, String(value));
      if (html) {
        html = html.replace(regex, String(value));
      }
    });

    // Handle arrays (like order items)
    const arrayRegex = /\{\{#(\w+)\}\}(.*?)\{\{\/\1\}\}/gs;
    content = content.replace(arrayRegex, (match, arrayName, itemTemplate) => {
      const arrayData = variables[arrayName];
      if (Array.isArray(arrayData)) {
        return arrayData.map(item => {
          let itemContent = itemTemplate;
          Object.entries(item).forEach(([key, value]) => {
            const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
            itemContent = itemContent.replace(regex, String(value));
          });
          return itemContent;
        }).join('');
      }
      return '';
    });

    if (html) {
      html = html.replace(arrayRegex, (match, arrayName, itemTemplate) => {
        const arrayData = variables[arrayName];
        if (Array.isArray(arrayData)) {
          return arrayData.map(item => {
            let itemContent = itemTemplate;
            Object.entries(item).forEach(([key, value]) => {
              const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
              itemContent = itemContent.replace(regex, String(value));
            });
            return itemContent;
          }).join('');
        }
        return '';
      });
    }

    return {
      subject,
      title: subject,
      message: content,
      html,
      variables
    };
  }

  getTemplate(type: NotificationTemplate, channel: NotificationChannel): NotificationTemplate | null {
    return this.templates.get(`${type}_${channel}`) || null;
  }

  private addLog(notificationId: string, log: NotificationLog) {
    const logs = this.logs.get(notificationId) || [];
    logs.push(log);
    this.logs.set(notificationId, logs);
  }
}

// Singleton instance
export const notificationService = new NotificationService();