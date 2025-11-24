export type OrderStatus = 
  | 'pending'      // Pedido criado, aguardando pagamento
  | 'paid'         // Pagamento confirmado
  | 'processing'   // Pedido sendo preparado
  | 'shipped'      // Pedido enviado
  | 'delivered'    // Pedido entregue
  | 'cancelled'    // Pedido cancelado
  | 'returned';    // Pedido devolvido

export type ReturnStatus = 
  | 'requested'    // Devolução solicitada
  | 'approved'     // Devolução aprovada
  | 'rejected'     // Devolução rejeitada
  | 'processing'   // Devolução em processamento
  | 'completed';   // Devolução concluída

export type NotificationType = 'email' | 'sms' | 'push';

export interface Address {
  id: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

export interface TrackingInfo {
  code: string;
  carrier: string;
  url?: string;
  estimatedDelivery?: Date;
  status?: string; // Added missing property
  events: TrackingEvent[];
}

export interface TrackingEvent {
  id: string;
  date: Date;
  timestamp: Date; // Added missing property (alias for date)
  status: string;
  description: string;
  location?: string;
}

export interface ShippingInfo {
  method: string;
  cost: number;
  estimatedDays: number;
  tracking?: TrackingInfo;
}

export interface PaymentInfo {
  method: string;
  status: string;
  transactionId: string;
  amount: number;
  installments?: number;
  paidAt?: Date;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string; // Added missing property
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  total: number;
  totalAmount: number; // Added missing property (alias for total)
  currency: string;
  shippingAddress: Address;
  billingAddress?: Address;
  shipping: ShippingInfo;
  payment: PaymentInfo;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  paidAt?: Date;
  shippedAt?: Date;
  deliveredAt?: Date;
  cancelledAt?: Date;
  returnedAt?: Date;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string; // Added missing property
  status: ReturnStatus;
  reason: string;
  description?: string;
  items: ReturnItem[];
  refundAmount: number;
  totalAmount: number; // Added missing property (alias for refundAmount)
  refundMethod: string;
  images?: string[];
  attachments?: ReturnAttachment[]; // Fixed type to support objects with filename and size
  adminNotes?: string; // Added missing property
  processedAt?: Date; // Added missing property
  createdAt: Date;
  updatedAt: Date;
  approvedAt?: Date;
  rejectedAt?: Date;
  completedAt?: Date;
  rejectionReason?: string;
}

export interface ReturnAttachment {
  filename: string;
  size: number;
  url?: string;
  type?: string;
}

export interface ReturnItem {
  id: string; // Added missing property
  orderItemId: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  originalPrice: number; // Added missing property (alias for price)
  quantity: number;
  returnQuantity: number; // Added missing property
  size: string;
  color: string;
  reason: string;
  condition: 'new' | 'used' | 'damaged';
}

export interface OrderNotification {
  id: string;
  orderId: string;
  type: NotificationType;
  recipient: string;
  subject: string;
  message: string;
  status: 'pending' | 'sent' | 'failed';
  sentAt?: Date;
  createdAt: Date;
}

export interface OrderFilter {
  status?: OrderStatus[];
  customerId?: string;
  customerEmail?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}

export interface OrderSummary {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  statusCounts: Record<OrderStatus, number>;
  topProducts: Array<{
    productId: string;
    name: string;
    quantity: number;
    revenue: number;
  }>;
}

// Interfaces para contexto e hooks
export interface OrderContextType {
  orders: Order[];
  currentOrder: Order | null;
  returns: ReturnRequest[];
  isLoading: boolean;
  error: string | null;
  
  // Order management
  createOrder: (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => Promise<Order>;
  updateOrder: (orderId: string, orderData: Partial<Order>) => Promise<void>; // Added missing method
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updateOrderPaymentStatus: (orderId: string, paymentStatus: string, transactionId?: string) => Promise<void>;
  getOrder: (orderId: string) => Promise<Order | null>;
  getOrdersByCustomer: (customerId: string) => Promise<Order[]>;
  searchOrders: (filter: OrderFilter) => Promise<Order[]>;
  refreshOrders: () => Promise<void>; // Added missing method
  
  // Tracking operations
  updateTrackingInfo: (orderId: string, tracking: TrackingInfo) => Promise<void>;
  addTrackingEvent: (orderId: string, event: Omit<TrackingEvent, 'id'>) => Promise<void>;
  
  // Return operations
  createReturnRequest: (returnData: Omit<ReturnRequest, 'id' | 'createdAt' | 'updatedAt'>) => Promise<ReturnRequest>;
  updateReturnRequest: (returnId: string, returnData: Partial<ReturnRequest>) => Promise<void>; // Added missing method
  updateReturnStatus: (returnId: string, status: ReturnStatus, reason?: string) => Promise<void>;
  getReturnsByCustomer: (customerId: string) => Promise<ReturnRequest[]>;
  
  // Notification operations
  sendOrderNotification: (orderId: string, type: NotificationType, template: string) => Promise<void>;
  
  // Analytics
  getOrderSummary: (dateFrom?: Date, dateTo?: Date) => Promise<OrderSummary>;
}