import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { 
  Order, 
  OrderStatus, 
  ReturnRequest, 
  ReturnStatus, 
  TrackingInfo, 
  TrackingEvent, 
  OrderFilter, 
  OrderSummary, 
  NotificationType,
  OrderContextType 
} from '@/types/order';

// Action types
type OrderAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER'; payload: Order }
  | { type: 'SET_CURRENT_ORDER'; payload: Order | null }
  | { type: 'SET_RETURNS'; payload: ReturnRequest[] }
  | { type: 'ADD_RETURN'; payload: ReturnRequest }
  | { type: 'UPDATE_RETURN'; payload: ReturnRequest };

// State interface
interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  returns: ReturnRequest[];
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  returns: [],
  isLoading: false,
  error: null,
};

// Reducer
function orderReducer(state: OrderState, action: OrderAction): OrderState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'SET_ORDERS':
      return { ...state, orders: action.payload, isLoading: false };
    
    case 'ADD_ORDER':
      return { 
        ...state, 
        orders: [action.payload, ...state.orders],
        isLoading: false 
      };
    
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map(order => 
          order.id === action.payload.id ? action.payload : order
        ),
        currentOrder: state.currentOrder?.id === action.payload.id 
          ? action.payload 
          : state.currentOrder,
        isLoading: false
      };
    
    case 'SET_CURRENT_ORDER':
      return { ...state, currentOrder: action.payload, isLoading: false };
    
    case 'SET_RETURNS':
      return { ...state, returns: action.payload, isLoading: false };
    
    case 'ADD_RETURN':
      return { 
        ...state, 
        returns: [action.payload, ...state.returns],
        isLoading: false 
      };
    
    case 'UPDATE_RETURN':
      return {
        ...state,
        returns: state.returns.map(returnReq => 
          returnReq.id === action.payload.id ? action.payload : returnReq
        ),
        isLoading: false
      };
    
    default:
      return state;
  }
}

// Create context
const OrderContext = createContext<OrderContextType | undefined>(undefined);

// Provider component
interface OrderProviderProps {
  children: ReactNode;
}

export const OrderProvider: React.FC<OrderProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(orderReducer, initialState);

  // Load orders from localStorage on mount
  useEffect(() => {
    const loadOrders = () => {
      try {
        const savedOrders = localStorage.getItem('orders');
        const savedReturns = localStorage.getItem('returns');
        
        if (savedOrders) {
          const orders = JSON.parse(savedOrders).map((order: any) => ({
            ...order,
            createdAt: new Date(order.createdAt),
            updatedAt: new Date(order.updatedAt),
            paidAt: order.paidAt ? new Date(order.paidAt) : undefined,
            shippedAt: order.shippedAt ? new Date(order.shippedAt) : undefined,
            deliveredAt: order.deliveredAt ? new Date(order.deliveredAt) : undefined,
            cancelledAt: order.cancelledAt ? new Date(order.cancelledAt) : undefined,
            returnedAt: order.returnedAt ? new Date(order.returnedAt) : undefined,
          }));
          dispatch({ type: 'SET_ORDERS', payload: orders });
        }
        
        if (savedReturns) {
          const returns = JSON.parse(savedReturns).map((returnReq: any) => ({
            ...returnReq,
            createdAt: new Date(returnReq.createdAt),
            updatedAt: new Date(returnReq.updatedAt),
            approvedAt: returnReq.approvedAt ? new Date(returnReq.approvedAt) : undefined,
            rejectedAt: returnReq.rejectedAt ? new Date(returnReq.rejectedAt) : undefined,
            completedAt: returnReq.completedAt ? new Date(returnReq.completedAt) : undefined,
          }));
          dispatch({ type: 'SET_RETURNS', payload: returns });
        }
      } catch (error) {
        console.error('Error loading orders from localStorage:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Erro ao carregar pedidos' });
      }
    };

    loadOrders();
  }, []);

  // Save orders to localStorage whenever orders change
  useEffect(() => {
    if (state.orders.length > 0) {
      localStorage.setItem('orders', JSON.stringify(state.orders));
    }
  }, [state.orders]);

  // Save returns to localStorage whenever returns change
  useEffect(() => {
    if (state.returns.length > 0) {
      localStorage.setItem('returns', JSON.stringify(state.returns));
    }
  }, [state.returns]);

  // Generate order number
  const generateOrderNumber = (): string => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `PG${timestamp}${random}`;
  };

  // Generate unique ID
  const generateId = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  // Order operations
  const createOrder = async (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>): Promise<Order> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const newOrder: Order = {
        ...orderData,
        id: generateId(),
        orderNumber: generateOrderNumber(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      dispatch({ type: 'ADD_ORDER', payload: newOrder });
      
      // Send order confirmation notification
      await sendOrderNotification(newOrder.id, 'email', 'order_confirmation');
      
      return newOrder;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao criar pedido' });
      throw error;
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const order = state.orders.find(o => o.id === orderId);
      if (!order) {
        throw new Error('Pedido não encontrado');
      }

      const updatedOrder: Order = {
        ...order,
        status,
        updatedAt: new Date(),
        ...(status === 'paid' && { paidAt: new Date() }),
        ...(status === 'shipped' && { shippedAt: new Date() }),
        ...(status === 'delivered' && { deliveredAt: new Date() }),
        ...(status === 'cancelled' && { cancelledAt: new Date() }),
        ...(status === 'returned' && { returnedAt: new Date() }),
      };

      dispatch({ type: 'UPDATE_ORDER', payload: updatedOrder });
      
      // Send status update notification
      await sendOrderNotification(orderId, 'email', `order_${status}`);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao atualizar status do pedido' });
      throw error;
    }
  };

  const getOrder = async (orderId: string): Promise<Order | null> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const order = state.orders.find(o => o.id === orderId) || null;
      dispatch({ type: 'SET_CURRENT_ORDER', payload: order });
      return order;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao buscar pedido' });
      return null;
    }
  };

  const getOrdersByCustomer = async (customerId: string): Promise<Order[]> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const customerOrders = state.orders.filter(o => o.customerId === customerId);
      dispatch({ type: 'SET_LOADING', payload: false });
      return customerOrders;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao buscar pedidos do cliente' });
      return [];
    }
  };

  const searchOrders = async (filter: OrderFilter): Promise<Order[]> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      let filteredOrders = [...state.orders];

      if (filter.status && filter.status.length > 0) {
        filteredOrders = filteredOrders.filter(o => filter.status!.includes(o.status));
      }

      if (filter.customerId) {
        filteredOrders = filteredOrders.filter(o => o.customerId === filter.customerId);
      }

      if (filter.customerEmail) {
        filteredOrders = filteredOrders.filter(o => 
          o.customerEmail.toLowerCase().includes(filter.customerEmail!.toLowerCase())
        );
      }

      if (filter.dateFrom) {
        filteredOrders = filteredOrders.filter(o => o.createdAt >= filter.dateFrom!);
      }

      if (filter.dateTo) {
        filteredOrders = filteredOrders.filter(o => o.createdAt <= filter.dateTo!);
      }

      if (filter.minAmount) {
        filteredOrders = filteredOrders.filter(o => o.total >= filter.minAmount!);
      }

      if (filter.maxAmount) {
        filteredOrders = filteredOrders.filter(o => o.total <= filter.maxAmount!);
      }

      if (filter.search) {
        const searchTerm = filter.search.toLowerCase();
        filteredOrders = filteredOrders.filter(o => 
          o.orderNumber.toLowerCase().includes(searchTerm) ||
          o.customerName.toLowerCase().includes(searchTerm) ||
          o.customerEmail.toLowerCase().includes(searchTerm)
        );
      }

      dispatch({ type: 'SET_LOADING', payload: false });
      return filteredOrders;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao buscar pedidos' });
      return [];
    }
  };

  // Tracking operations
  const updateTrackingInfo = async (orderId: string, tracking: TrackingInfo): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const order = state.orders.find(o => o.id === orderId);
      if (!order) {
        throw new Error('Pedido não encontrado');
      }

      const updatedOrder: Order = {
        ...order,
        shipping: {
          ...order.shipping,
          tracking,
        },
        updatedAt: new Date(),
      };

      dispatch({ type: 'UPDATE_ORDER', payload: updatedOrder });
      
      // Send tracking notification
      await sendOrderNotification(orderId, 'email', 'tracking_update');
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao atualizar informações de rastreamento' });
      throw error;
    }
  };

  const addTrackingEvent = async (orderId: string, event: Omit<TrackingEvent, 'id'>): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const order = state.orders.find(o => o.id === orderId);
      if (!order || !order.shipping.tracking) {
        throw new Error('Pedido ou informações de rastreamento não encontrados');
      }

      const newEvent: TrackingEvent = {
        ...event,
        id: generateId(),
      };

      const updatedTracking: TrackingInfo = {
        ...order.shipping.tracking,
        events: [newEvent, ...order.shipping.tracking.events],
      };

      await updateTrackingInfo(orderId, updatedTracking);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao adicionar evento de rastreamento' });
      throw error;
    }
  };

  // Return operations
  const createReturnRequest = async (returnData: Omit<ReturnRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<ReturnRequest> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const newReturn: ReturnRequest = {
        ...returnData,
        id: generateId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      dispatch({ type: 'ADD_RETURN', payload: newReturn });
      
      // Send return request notification
      await sendOrderNotification(returnData.orderId, 'email', 'return_requested');
      
      return newReturn;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao criar solicitação de devolução' });
      throw error;
    }
  };

  const updateReturnStatus = async (returnId: string, status: ReturnStatus, reason?: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const returnRequest = state.returns.find(r => r.id === returnId);
      if (!returnRequest) {
        throw new Error('Solicitação de devolução não encontrada');
      }

      const updatedReturn: ReturnRequest = {
        ...returnRequest,
        status,
        updatedAt: new Date(),
        ...(status === 'approved' && { approvedAt: new Date() }),
        ...(status === 'rejected' && { 
          rejectedAt: new Date(),
          rejectionReason: reason 
        }),
        ...(status === 'completed' && { completedAt: new Date() }),
      };

      dispatch({ type: 'UPDATE_RETURN', payload: updatedReturn });
      
      // Send return status notification
      await sendOrderNotification(returnRequest.orderId, 'email', `return_${status}`);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao atualizar status da devolução' });
      throw error;
    }
  };

  const getReturnsByCustomer = async (customerId: string): Promise<ReturnRequest[]> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const customerReturns = state.returns.filter(r => r.customerId === customerId);
      dispatch({ type: 'SET_LOADING', payload: false });
      return customerReturns;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao buscar devoluções do cliente' });
      return [];
    }
  };

  // Notification operations
  const sendOrderNotification = async (orderId: string, type: NotificationType, template: string): Promise<void> => {
    try {
      // Simulated notification sending
      console.log(`Sending ${type} notification for order ${orderId} with template ${template}`);
      
      // In a real implementation, this would integrate with email/SMS services
      // For now, we'll just log the notification
      
      const order = state.orders.find(o => o.id === orderId);
      if (order) {
        const notification = {
          id: generateId(),
          orderId,
          type,
          recipient: type === 'email' ? order.customerEmail : order.customerName,
          subject: getNotificationSubject(template, order),
          message: getNotificationMessage(template, order),
          status: 'sent' as const,
          sentAt: new Date(),
          createdAt: new Date(),
        };
        
        console.log('Notification sent:', notification);
      }
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  };

  // Helper functions for notifications
  const getNotificationSubject = (template: string, order: Order): string => {
    const subjects: Record<string, string> = {
      order_confirmation: `Pedido confirmado - ${order.orderNumber}`,
      order_paid: `Pagamento confirmado - ${order.orderNumber}`,
      order_processing: `Pedido em preparação - ${order.orderNumber}`,
      order_shipped: `Pedido enviado - ${order.orderNumber}`,
      order_delivered: `Pedido entregue - ${order.orderNumber}`,
      order_cancelled: `Pedido cancelado - ${order.orderNumber}`,
      tracking_update: `Atualização de rastreamento - ${order.orderNumber}`,
      return_requested: `Solicitação de devolução - ${order.orderNumber}`,
      return_approved: `Devolução aprovada - ${order.orderNumber}`,
      return_rejected: `Devolução rejeitada - ${order.orderNumber}`,
      return_completed: `Devolução concluída - ${order.orderNumber}`,
    };
    
    return subjects[template] || `Atualização do pedido - ${order.orderNumber}`;
  };

  const getNotificationMessage = (template: string, order: Order): string => {
    const messages: Record<string, string> = {
      order_confirmation: `Olá ${order.customerName}, seu pedido ${order.orderNumber} foi confirmado com sucesso!`,
      order_paid: `Pagamento do pedido ${order.orderNumber} foi confirmado. Agora vamos preparar seu pedido.`,
      order_processing: `Seu pedido ${order.orderNumber} está sendo preparado para envio.`,
      order_shipped: `Seu pedido ${order.orderNumber} foi enviado! Código de rastreamento: ${order.shipping.tracking?.code || 'N/A'}`,
      order_delivered: `Seu pedido ${order.orderNumber} foi entregue com sucesso!`,
      order_cancelled: `Seu pedido ${order.orderNumber} foi cancelado.`,
      tracking_update: `Há uma nova atualização no rastreamento do seu pedido ${order.orderNumber}.`,
      return_requested: `Recebemos sua solicitação de devolução para o pedido ${order.orderNumber}.`,
      return_approved: `Sua solicitação de devolução para o pedido ${order.orderNumber} foi aprovada.`,
      return_rejected: `Sua solicitação de devolução para o pedido ${order.orderNumber} foi rejeitada.`,
      return_completed: `A devolução do pedido ${order.orderNumber} foi concluída.`,
    };
    
    return messages[template] || `Atualização sobre seu pedido ${order.orderNumber}.`;
  };

  // Analytics
  const getOrderSummary = async (dateFrom?: Date, dateTo?: Date): Promise<OrderSummary> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      let filteredOrders = [...state.orders];
      
      if (dateFrom) {
        filteredOrders = filteredOrders.filter(o => o.createdAt >= dateFrom);
      }
      
      if (dateTo) {
        filteredOrders = filteredOrders.filter(o => o.createdAt <= dateTo);
      }

      const totalOrders = filteredOrders.length;
      const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      const statusCounts = filteredOrders.reduce((counts, order) => {
        counts[order.status] = (counts[order.status] || 0) + 1;
        return counts;
      }, {} as Record<OrderStatus, number>);

      // Calculate top products
      const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
      
      filteredOrders.forEach(order => {
        order.items.forEach(item => {
          const existing = productMap.get(item.productId);
          if (existing) {
            existing.quantity += item.quantity;
            existing.revenue += item.price * item.quantity;
          } else {
            productMap.set(item.productId, {
              name: item.name,
              quantity: item.quantity,
              revenue: item.price * item.quantity,
            });
          }
        });
      });

      const topProducts = Array.from(productMap.entries())
        .map(([productId, data]) => ({ productId, ...data }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);

      const summary: OrderSummary = {
        totalOrders,
        totalRevenue,
        averageOrderValue,
        statusCounts,
        topProducts,
      };

      dispatch({ type: 'SET_LOADING', payload: false });
      return summary;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao gerar resumo de pedidos' });
      throw error;
    }
  };

  // Missing methods implementation
  const updateOrder = async (orderId: string, orderData: Partial<Order>): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const existingOrder = state.orders.find(o => o.id === orderId);
      if (!existingOrder) {
        throw new Error('Pedido não encontrado');
      }

      const updatedOrder: Order = {
        ...existingOrder,
        ...orderData,
        updatedAt: new Date(),
      };

      dispatch({ type: 'UPDATE_ORDER', payload: updatedOrder });
      
      // Save to localStorage
      const updatedOrders = state.orders.map(o => o.id === orderId ? updatedOrder : o);
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao atualizar pedido' });
      throw error;
    }
  };

  const refreshOrders = async (): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      // In a real implementation, this would fetch from an API
      // For now, we'll reload from localStorage
      const savedOrders = localStorage.getItem('orders');
      const orders = savedOrders ? JSON.parse(savedOrders) : [];
      
      // Convert date strings back to Date objects
      const parsedOrders = orders.map((order: any) => ({
        ...order,
        createdAt: new Date(order.createdAt),
        updatedAt: new Date(order.updatedAt),
        paidAt: order.paidAt ? new Date(order.paidAt) : undefined,
        shippedAt: order.shippedAt ? new Date(order.shippedAt) : undefined,
        deliveredAt: order.deliveredAt ? new Date(order.deliveredAt) : undefined,
        cancelledAt: order.cancelledAt ? new Date(order.cancelledAt) : undefined,
        returnedAt: order.returnedAt ? new Date(order.returnedAt) : undefined,
      }));

      dispatch({ type: 'SET_ORDERS', payload: parsedOrders });
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao atualizar lista de pedidos' });
      throw error;
    }
  };

  const updateReturnRequest = async (returnId: string, returnData: Partial<ReturnRequest>): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const existingReturn = state.returns.find(r => r.id === returnId);
      if (!existingReturn) {
        throw new Error('Solicitação de devolução não encontrada');
      }

      const updatedReturn: ReturnRequest = {
        ...existingReturn,
        ...returnData,
        updatedAt: new Date(),
      };

      dispatch({ type: 'UPDATE_RETURN', payload: updatedReturn });
      
      // Save to localStorage
      const updatedReturns = state.returns.map(r => r.id === returnId ? updatedReturn : r);
      localStorage.setItem('returns', JSON.stringify(updatedReturns));
      
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao atualizar solicitação de devolução' });
      throw error;
    }
  };

  const updateOrderPaymentStatus = async (orderId: string, paymentStatus: string, transactionId?: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const existingOrder = state.orders.find(o => o.id === orderId);
      if (!existingOrder) {
        throw new Error('Pedido não encontrado');
      }

      const updatedOrder: Order = {
        ...existingOrder,
        payment: {
          ...existingOrder.payment,
          status: paymentStatus,
          transactionId: transactionId || existingOrder.payment.transactionId,
        },
        updatedAt: new Date(),
        paidAt: paymentStatus === 'paid' ? new Date() : existingOrder.paidAt,
      };

      dispatch({ type: 'UPDATE_ORDER', payload: updatedOrder });
      
      // Save to localStorage
      const updatedOrders = state.orders.map(o => o.id === orderId ? updatedOrder : o);
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao atualizar status do pagamento' });
      throw error;
    }
  };

  const contextValue: OrderContextType = {
    ...state,
    createOrder,
    updateOrder,
    updateOrderStatus,
    updateOrderPaymentStatus,
    getOrder,
    getOrdersByCustomer,
    searchOrders,
    refreshOrders,
    updateTrackingInfo,
    addTrackingEvent,
    createReturnRequest,
    updateReturnRequest,
    updateReturnStatus,
    getReturnsByCustomer,
    sendOrderNotification,
    getOrderSummary,
  };

  return (
    <OrderContext.Provider value={contextValue}>
      {children}
    </OrderContext.Provider>
  );
};

// Custom hook
export const useOrder = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};

export default OrderContext;