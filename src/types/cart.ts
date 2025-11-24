export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  size: string;
  color?: string;
  quantity: number;
  weight?: number; // Para cálculo de frete
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

export interface ShippingOption {
  id: string;
  name: string;
  price: number;
  estimatedDays: number;
  description: string;
  company: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed' | 'freeShipping';
  value: number;
  description: string;
  minOrderValue?: number;
  maxDiscount?: number;
  expiresAt?: Date;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
  applicableCategories?: string[];
  applicableProducts?: string[];
}

export interface ShippingAddress {
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
}

export interface CartSummary {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  totalItems: number;
  totalWeight: number;
  appliedCoupon?: Coupon;
  selectedShipping?: ShippingOption;
}

export interface AbandonedCart {
  id: string;
  userId?: string;
  email?: string;
  items: CartItem[];
  createdAt: Date;
  lastUpdated: Date;
  remindersSent: number;
  recovered: boolean;
  recoveredAt?: Date;
  totalValue: number;
}

export interface CartState {
  items: CartItem[];
  summary: CartSummary;
  shippingAddress?: ShippingAddress;
  availableShippingOptions: ShippingOption[];
  appliedCoupon?: Coupon;
  selectedShipping?: ShippingOption;
  isLoading: boolean;
  lastUpdated: Date;
  sessionId: string;
}

export interface FreightCalculationRequest {
  zipCode: string;
  items: CartItem[];
  totalWeight: number;
  totalValue: number;
}

export interface FreightCalculationResponse {
  success: boolean;
  options: ShippingOption[];
  error?: string;
}

export interface CouponValidationRequest {
  code: string;
  cartValue: number;
  items: CartItem[];
  userId?: string;
}

export interface CouponValidationResponse {
  valid: boolean;
  coupon?: Coupon;
  error?: string;
  discount?: number;
}

// Eventos para tracking de carrinho abandonado
export interface CartEvent {
  type: 'item_added' | 'item_removed' | 'item_updated' | 'coupon_applied' | 'shipping_calculated' | 'checkout_started' | 'cart_abandoned' | 'cart_cleared';
  timestamp: Date | string;
  sessionId?: string;
  productId?: string;
  quantity?: number;
  data?: any;
}

export interface CartAnalytics {
  events: CartEvent[];
  abandonmentTime: number; // em minutos
  lastActivity: Date;
}