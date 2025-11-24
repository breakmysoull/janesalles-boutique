export type NotificationChannel = 'email' | 'sms' | 'push' | 'whatsapp';

export type NotificationTemplateType = 
  | 'order_confirmation'
  | 'payment_confirmed'
  | 'order_shipped'
  | 'order_delivered'
  | 'order_cancelled'
  | 'return_requested'
  | 'return_approved'
  | 'return_rejected';

export interface NotificationRecipient {
  name: string;
  email?: string;
  phone?: string;
  userId?: string;
}

export interface NotificationContent {
  subject: string;
  title: string;
  message: string;
  html?: string;
  variables?: Record<string, any>;
}

export interface NotificationAttachment {
  filename: string;
  content: string;
  contentType: string;
}

export interface NotificationRequest {
  id: string;
  template: NotificationTemplateType; // Changed from NotificationTemplate to NotificationTemplateType
  channel: NotificationChannel;
  recipient: NotificationRecipient;
  content: NotificationContent;
  attachments?: NotificationAttachment[];
  scheduledAt?: Date;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface NotificationResponse {
  id: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'cancelled';
  sentAt?: Date;
  deliveredAt?: Date;
  failureReason?: string;
  externalId?: string;
  cost?: number;
  metadata?: Record<string, any>;
}

export interface NotificationLog {
  id: string;
  notificationId: string;
  status: NotificationResponse['status'];
  timestamp: Date;
  message?: string;
  error?: string;
  metadata?: Record<string, any>;
}

export interface NotificationProvider {
  name: string;
  type: NotificationChannel;
  enabled: boolean;
  config: Record<string, any>;
  rateLimit?: {
    requests: number;
    period: number; // in seconds
  };
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: NotificationTemplateType; // Changed from NotificationTemplate to NotificationTemplateType
  channel: NotificationChannel;
  subject: string;
  content: string;
  htmlContent?: string;
  variables: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationPreferences {
  userId?: string;
  email?: string;
  channels: {
    email: boolean;
    sms: boolean;
    push: boolean;
    whatsapp: boolean;
  };
  templates: {
    [key in NotificationTemplateType]?: boolean; // Changed from NotificationTemplate to NotificationTemplateType
  };
  quietHours?: {
    enabled: boolean;
    start: string; // HH:mm format
    end: string; // HH:mm format
    timezone: string;
  };
}

export interface NotificationStats {
  total: number;
  sent: number;
  delivered: number;
  failed: number;
  pending: number;
  byChannel: Record<NotificationChannel, number>;
  byTemplate: Record<NotificationTemplateType, number>; // Changed from NotificationTemplate to NotificationTemplateType
  successRate: number;
  averageDeliveryTime: number; // in seconds
}

export interface NotificationService {
  sendNotification(request: NotificationRequest): Promise<NotificationResponse>;
  getNotificationStatus(id: string): Promise<NotificationResponse>;
  cancelNotification(id: string): Promise<boolean>;
  getNotificationLogs(notificationId: string): Promise<NotificationLog[]>;
  getStats(dateRange?: { start: Date; end: Date }): Promise<NotificationStats>;
  validateTemplate(template: NotificationTemplateType): Promise<boolean>; // Changed from NotificationTemplate to NotificationTemplateType
  renderTemplate(templateId: string, variables: Record<string, any>): Promise<NotificationContent>;
}

export interface NotificationContextType {
  // Notification operations
  sendOrderNotification: (orderId: string, template: NotificationTemplateType, customData?: Record<string, any>) => Promise<NotificationResponse>; // Changed from NotificationTemplate to NotificationTemplateType
  sendCustomNotification: (request: NotificationRequest) => Promise<NotificationResponse>;
  
  // Status and history
  getNotificationStatus: (id: string) => Promise<NotificationResponse>;
  getNotificationHistory: (orderId?: string, userId?: string) => Promise<NotificationResponse[]>;
  
  // Templates
  templates: NotificationTemplate[];
  getTemplate: (type: NotificationTemplateType, channel: NotificationChannel) => NotificationTemplate | null; // Changed from NotificationTemplate to NotificationTemplateType
  updateTemplate: (template: NotificationTemplate) => Promise<void>;
  
  // Preferences
  preferences: NotificationPreferences | null;
  updatePreferences: (preferences: Partial<NotificationPreferences>) => Promise<void>;
  
  // Providers
  providers: NotificationProvider[];
  updateProvider: (provider: NotificationProvider) => Promise<void>;
  
  // Stats
  stats: NotificationStats | null;
  refreshStats: () => Promise<void>;
  
  // State
  isLoading: boolean;
  error: string | null;
}