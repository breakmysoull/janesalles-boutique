import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { 
  NotificationContextType,
  NotificationRequest,
  NotificationResponse,
  NotificationTemplate,
  NotificationTemplateType,
  NotificationPreferences,
  NotificationProvider as NotificationProviderType,
  NotificationStats,
  NotificationChannel
} from '@/types/notification';
import { Order } from '@/types/order';
import { notificationService } from '@/services/notificationService';

interface NotificationState {
  notifications: NotificationResponse[];
  templates: NotificationTemplate[];
  preferences: NotificationPreferences | null;
  providers: NotificationProviderType[];
  stats: NotificationStats | null;
  isLoading: boolean;
  error: string | null;
}

type NotificationAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_NOTIFICATION'; payload: NotificationResponse }
  | { type: 'UPDATE_NOTIFICATION'; payload: NotificationResponse }
  | { type: 'SET_TEMPLATES'; payload: NotificationTemplate[] }
  | { type: 'UPDATE_TEMPLATE'; payload: NotificationTemplate }
  | { type: 'SET_PREFERENCES'; payload: NotificationPreferences }
  | { type: 'SET_PROVIDERS'; payload: NotificationProviderType[] }
  | { type: 'UPDATE_PROVIDER'; payload: NotificationProviderType }
  | { type: 'SET_STATS'; payload: NotificationStats }
  | { type: 'SET_NOTIFICATIONS'; payload: NotificationResponse[] };

const initialState: NotificationState = {
  notifications: [],
  templates: [],
  preferences: null,
  providers: [],
  stats: null,
  isLoading: false,
  error: null,
};

function notificationReducer(state: NotificationState, action: NotificationAction): NotificationState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      };
    
    case 'UPDATE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload.id ? action.payload : notification
        ),
      };
    
    case 'SET_NOTIFICATIONS':
      return { ...state, notifications: action.payload };
    
    case 'SET_TEMPLATES':
      return { ...state, templates: action.payload };
    
    case 'UPDATE_TEMPLATE':
      return {
        ...state,
        templates: state.templates.map(template =>
          template.id === action.payload.id ? action.payload : template
        ),
      };
    
    case 'SET_PREFERENCES':
      return { ...state, preferences: action.payload };
    
    case 'SET_PROVIDERS':
      return { ...state, providers: action.payload };
    
    case 'UPDATE_PROVIDER':
      return {
        ...state,
        providers: state.providers.map(provider =>
          provider.name === action.payload.name ? action.payload : provider
        ),
      };
    
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    
    default:
      return state;
  }
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Load preferences from localStorage
      const savedPreferences = localStorage.getItem('notification_preferences');
      if (savedPreferences) {
        dispatch({ type: 'SET_PREFERENCES', payload: JSON.parse(savedPreferences) });
      } else {
        // Set default preferences
        const defaultPreferences: NotificationPreferences = {
          channels: {
            email: true,
            sms: true,
            push: false,
            whatsapp: false,
          },
          templates: {
            order_confirmation: true,
            payment_confirmed: true,
            order_shipped: true,
            order_delivered: true,
            order_cancelled: true,
            return_requested: true,
            return_approved: true,
            return_rejected: true,
          },
          quietHours: {
            enabled: false,
            start: '22:00',
            end: '08:00',
            timezone: 'America/Sao_Paulo',
          },
        };
        dispatch({ type: 'SET_PREFERENCES', payload: defaultPreferences });
      }

      // Load providers
      const defaultProviders: NotificationProviderType[] = [
        {
          name: 'email',
          type: 'email',
          enabled: true,
          config: {
            fromEmail: 'noreply@plusgospel.com',
            fromName: 'Plus Gospel Boutique',
          },
          rateLimit: {
            requests: 100,
            period: 3600, // 1 hour
          },
        },
        {
          name: 'sms',
          type: 'sms',
          enabled: true,
          config: {
            fromNumber: '+5511999999999',
          },
          rateLimit: {
            requests: 50,
            period: 3600, // 1 hour
          },
        },
        {
          name: 'whatsapp',
          type: 'whatsapp',
          enabled: false,
          config: {
            fromNumber: '+5511999999999',
          },
          rateLimit: {
            requests: 30,
            period: 3600, // 1 hour
          },
        },
      ];
      dispatch({ type: 'SET_PROVIDERS', payload: defaultProviders });

      // Load stats
      await refreshStats();
      
    } catch (error) {
      dispatch({ 
        type: 'SET_ERROR', 
        payload: error instanceof Error ? error.message : 'Failed to load notification data' 
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const sendOrderNotification = useCallback(async (
    orderId: string, 
    template: NotificationTemplateType, 
    customData?: Record<string, any>
  ): Promise<NotificationResponse> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      // Get order data (in a real app, this would come from the order context or API)
      const orderData = getOrderDataForNotification(orderId);
      if (!orderData) {
        throw new Error('Order not found');
      }

      // Determine preferred channel based on preferences
      const preferredChannel = getPreferredChannel(template);
      
      // Get template
      const notificationTemplate = notificationService.getTemplate(template, preferredChannel);
      if (!notificationTemplate) {
        throw new Error(`Template not found: ${template} for ${preferredChannel}`);
      }

      // Prepare template variables
      const variables = {
        customerName: orderData.customerName,
        orderNumber: orderData.orderNumber,
        orderDate: new Intl.DateTimeFormat('pt-BR').format(orderData.createdAt),
        orderTotal: new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        }).format(orderData.total),
        items: orderData.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          }).format(item.price),
        })),
        trackingCode: orderData.shipping?.tracking?.code || '',
        carrier: orderData.shipping?.tracking?.carrier || '',
        estimatedDelivery: orderData.shipping?.tracking?.estimatedDelivery 
          ? new Intl.DateTimeFormat('pt-BR').format(orderData.shipping.tracking.estimatedDelivery)
          : '',
        ...customData,
      };

      // Render template
      const content = await notificationService.renderTemplate(notificationTemplate.id, variables);

      // Create notification request
      const request: NotificationRequest = {
        id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        template,
        channel: preferredChannel,
        recipient: {
          name: orderData.customerName,
          email: orderData.customerEmail,
          phone: orderData.customerPhone,
        },
        content,
        priority: 'normal',
        metadata: {
          orderId,
          orderNumber: orderData.orderNumber,
          template,
        },
        createdAt: new Date(),
      };

      // Send notification
      const response = await notificationService.sendNotification(request);
      
      dispatch({ type: 'ADD_NOTIFICATION', payload: response });
      
      return response;
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send notification';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.preferences]);

  const sendCustomNotification = useCallback(async (request: NotificationRequest): Promise<NotificationResponse> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const response = await notificationService.sendNotification(request);
      dispatch({ type: 'ADD_NOTIFICATION', payload: response });
      
      return response;
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send notification';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const getNotificationStatus = useCallback(async (id: string): Promise<NotificationResponse> => {
    const response = await notificationService.getNotificationStatus(id);
    dispatch({ type: 'UPDATE_NOTIFICATION', payload: response });
    return response;
  }, []);

  const getNotificationHistory = useCallback(async (orderId?: string, userId?: string): Promise<NotificationResponse[]> => {
    // In a real app, this would filter by orderId or userId
    return state.notifications.filter(notification => {
      if (orderId && notification.metadata?.orderId !== orderId) return false;
      if (userId && notification.metadata?.userId !== userId) return false;
      return true;
    });
  }, [state.notifications]);

  const getTemplate = useCallback((type: NotificationTemplateType, channel: NotificationChannel): NotificationTemplateType | null => {
    return notificationService.getTemplate(type, channel);
  }, []);

  const updateTemplate = useCallback(async (template: NotificationTemplateType): Promise<void> => {
    // In a real app, this would save to a backend
    dispatch({ type: 'UPDATE_TEMPLATE', payload: template });
  }, []);

  const updatePreferences = useCallback(async (preferences: Partial<NotificationPreferences>): Promise<void> => {
    const updatedPreferences = { ...state.preferences, ...preferences } as NotificationPreferences;
    dispatch({ type: 'SET_PREFERENCES', payload: updatedPreferences });
    
    // Save to localStorage
    localStorage.setItem('notification_preferences', JSON.stringify(updatedPreferences));
  }, [state.preferences]);

  const updateProvider = useCallback(async (provider: NotificationProviderType): Promise<void> => {
    dispatch({ type: 'UPDATE_PROVIDER', payload: provider });
  }, []);

  const refreshStats = useCallback(async (): Promise<void> => {
    try {
      const stats = await notificationService.getStats();
      dispatch({ type: 'SET_STATS', payload: stats });
    } catch (error) {
      console.error('Failed to refresh notification stats:', error);
    }
  }, []);

  // Helper functions
  const getOrderDataForNotification = (orderId: string): Order | null => {
    // In a real app, this would get data from OrderContext or API
    // For now, return mock data
    return {
      id: orderId,
      orderNumber: `ORD-${Date.now()}`,
      customerName: 'João Silva',
      customerEmail: 'joao@example.com',
      customerPhone: '+5511999999999',
      createdAt: new Date(),
      total: 299.90,
      items: [
        {
          id: '1',
          name: 'Camiseta Gospel',
          quantity: 2,
          price: 149.95,
          size: 'M',
          color: 'Branco',
          image: '/placeholder-product.jpg',
        }
      ],
      shipping: {
        method: 'Correios PAC',
        cost: 15.90,
        tracking: {
          code: 'BR123456789',
          carrier: 'Correios',
          status: 'shipped',
          estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          events: [],
          url: 'https://correios.com.br/rastreamento'
        }
      }
    } as Order;
  };

  const getPreferredChannel = (template: NotificationTemplateType): NotificationChannel => {
    if (!state.preferences) return 'email';
    
    // Priority order based on template type
    const channelPriority: Record<NotificationTemplateType, NotificationChannel[]> = {
      order_confirmation: ['email', 'sms', 'whatsapp'],
      payment_confirmed: ['email', 'sms'],
      order_shipped: ['email', 'sms', 'whatsapp'],
      order_delivered: ['sms', 'whatsapp', 'email'],
      order_cancelled: ['email', 'sms'],
      return_requested: ['email'],
      return_approved: ['email', 'sms'],
      return_rejected: ['email'],
    };

    const priorities = channelPriority[template] || ['email'];
    
    for (const channel of priorities) {
      if (state.preferences.channels[channel] && 
          state.preferences.templates[template] !== false) {
        return channel;
      }
    }
    
    return 'email'; // fallback
  };

  const contextValue: NotificationContextType = {
    // Notification management
    sendOrderNotification,
    sendCustomNotification,
    
    // Status tracking
    getNotificationStatus,
    getNotificationHistory,
    
    // Templates
    templates: state.templates,
    getTemplate,
    updateTemplate,
    
    // Preferences
    preferences: state.preferences,
    updatePreferences,
    
    // Providers
    providers: state.providers,
    updateProvider,
    
    // Stats
    stats: state.stats,
    refreshStats,
    
    // State
    isLoading: state.isLoading,
    error: state.error,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;