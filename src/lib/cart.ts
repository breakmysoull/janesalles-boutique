import { CartItem, CartSummary, Coupon, ShippingOption, FreightCalculationRequest, FreightCalculationResponse, CouponValidationRequest, CouponValidationResponse, AbandonedCart, CartEvent } from '@/types/cart';

// Constantes para cálculos
export const SHIPPING_CONFIG = {
  FREE_SHIPPING_THRESHOLD: 199.99,
  DEFAULT_WEIGHT: 0.5, // kg
  ABANDONMENT_TIME: 30, // minutos
  MAX_REMINDERS: 3,
};

// Gerar ID único para sessão
export const generateSessionId = (): string => {
  return `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Calcular subtotal do carrinho
export const calculateSubtotal = (items: CartItem[]): number => {
  return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

// Calcular peso total
export const calculateTotalWeight = (items: CartItem[]): number => {
  return items.reduce((total, item) => {
    const weight = item.weight || SHIPPING_CONFIG.DEFAULT_WEIGHT;
    return total + (weight * item.quantity);
  }, 0);
};

// Validar CEP brasileiro
export const validateZipCode = (zipCode: string): boolean => {
  const cleanZip = zipCode.replace(/\D/g, '');
  return /^[0-9]{8}$/.test(cleanZip);
};

// Formatar CEP
export const formatZipCode = (zipCode: string): string => {
  const clean = zipCode.replace(/\D/g, '');
  return clean.replace(/^(\d{5})(\d{3})$/, '$1-$2');
};

// Calcular desconto do cupom
export const calculateCouponDiscount = (coupon: Coupon, cartValue: number, items: CartItem[]): number => {
  if (!coupon.isActive) return 0;
  
  // Verificar valor mínimo
  if (coupon.minOrderValue && cartValue < coupon.minOrderValue) {
    return 0;
  }

  let discount = 0;

  switch (coupon.type) {
    case 'percentage':
      discount = cartValue * (coupon.value / 100);
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
      break;
    
    case 'fixed':
      discount = Math.min(coupon.value, cartValue);
      break;
    
    case 'freeShipping':
      // Retorna 0 aqui, mas será aplicado no cálculo do frete
      discount = 0;
      break;
  }

  return Math.round(discount * 100) / 100;
};

// Simular cálculo de frete (integração com Correios/transportadoras)
export const calculateShipping = async (request: FreightCalculationRequest): Promise<FreightCalculationResponse> => {
  try {
    // Validar CEP
    if (!validateZipCode(request.zipCode)) {
      return {
        success: false,
        options: [],
        error: 'CEP inválido'
      };
    }

    // Simular delay de API
    await new Promise(resolve => setTimeout(resolve, 1000));

    const basePrice = 15.90;
    const weightFactor = request.totalWeight * 2.5;
    const valueFactor = request.totalValue * 0.01;

    const options: ShippingOption[] = [
      {
        id: 'pac',
        name: 'PAC',
        price: Math.round((basePrice + weightFactor) * 100) / 100,
        estimatedDays: 8,
        description: 'Entrega econômica',
        company: 'Correios'
      },
      {
        id: 'sedex',
        name: 'SEDEX',
        price: Math.round((basePrice + weightFactor + valueFactor) * 100) / 100,
        estimatedDays: 3,
        description: 'Entrega rápida',
        company: 'Correios'
      },
      {
        id: 'express',
        name: 'Entrega Expressa',
        price: Math.round((basePrice + weightFactor + valueFactor + 10) * 100) / 100,
        estimatedDays: 1,
        description: 'Entrega no mesmo dia ou próximo dia útil',
        company: 'PlusGospel Express'
      }
    ];

    // Aplicar frete grátis se aplicável
    if (request.totalValue >= SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD) {
      options.forEach(option => {
        if (option.id === 'pac') {
          option.price = 0;
          option.description = 'Frete grátis - Entrega econômica';
        }
      });
    }

    return {
      success: true,
      options
    };
  } catch (error) {
    return {
      success: false,
      options: [],
      error: 'Erro ao calcular frete. Tente novamente.'
    };
  }
};

// Validar cupom de desconto
export const validateCoupon = async (request: CouponValidationRequest): Promise<CouponValidationResponse> => {
  try {
    // Simular delay de API
    await new Promise(resolve => setTimeout(resolve, 500));

    // Cupons de exemplo
    const availableCoupons: Coupon[] = [
      {
        id: '1',
        code: 'GOSPEL10',
        type: 'percentage',
        value: 10,
        description: '10% de desconto',
        minOrderValue: 50,
        maxDiscount: 50,
        usageLimit: 100,
        usedCount: 25,
        isActive: true
      },
      {
        id: '2',
        code: 'FRETEGRATIS',
        type: 'freeShipping',
        value: 0,
        description: 'Frete grátis',
        minOrderValue: 100,
        usageLimit: 50,
        usedCount: 10,
        isActive: true
      },
      {
        id: '3',
        code: 'DESCONTO20',
        type: 'fixed',
        value: 20,
        description: 'R$ 20 de desconto',
        minOrderValue: 80,
        usageLimit: 200,
        usedCount: 150,
        isActive: true
      },
      {
        id: '4',
        code: 'PRIMEIRAVEZ',
        type: 'percentage',
        value: 15,
        description: '15% de desconto para primeira compra',
        maxDiscount: 30,
        usageLimit: 1000,
        usedCount: 500,
        isActive: true
      }
    ];

    const coupon = availableCoupons.find(c => 
      c.code.toLowerCase() === request.code.toLowerCase() && c.isActive
    );

    if (!coupon) {
      return {
        valid: false,
        error: 'Cupom inválido ou expirado'
      };
    }

    // Verificar limite de uso
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return {
        valid: false,
        error: 'Cupom esgotado'
      };
    }

    // Verificar valor mínimo
    if (coupon.minOrderValue && request.cartValue < coupon.minOrderValue) {
      return {
        valid: false,
        error: `Valor mínimo de R$ ${coupon.minOrderValue.toFixed(2)} não atingido`
      };
    }

    // Calcular desconto
    const discount = calculateCouponDiscount(coupon, request.cartValue, request.items);

    return {
      valid: true,
      coupon,
      discount
    };
  } catch (error) {
    return {
      valid: false,
      error: 'Erro ao validar cupom. Tente novamente.'
    };
  }
};

// Calcular resumo do carrinho
export const calculateCartSummary = (
  items: CartItem[],
  appliedCoupon?: Coupon,
  selectedShipping?: ShippingOption
): CartSummary => {
  const subtotal = calculateSubtotal(items);
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalWeight = calculateTotalWeight(items);
  
  let discount = 0;
  if (appliedCoupon) {
    discount = calculateCouponDiscount(appliedCoupon, subtotal, items);
  }

  let shipping = selectedShipping?.price || 0;
  
  // Aplicar frete grátis se cupom for do tipo freeShipping
  if (appliedCoupon?.type === 'freeShipping' && selectedShipping) {
    shipping = 0;
  }

  const total = subtotal - discount + shipping;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    shipping: Math.round(shipping * 100) / 100,
    total: Math.round(total * 100) / 100,
    totalItems,
    totalWeight: Math.round(totalWeight * 100) / 100,
    appliedCoupon,
    selectedShipping
  };
};

// Persistência no localStorage
export const saveCartToStorage = (cartData: any): void => {
  try {
    localStorage.setItem('plusgospel_cart', JSON.stringify({
      ...cartData,
      lastUpdated: new Date().toISOString()
    }));
  } catch (error) {
    console.error('Erro ao salvar carrinho:', error);
  }
};

export const loadCartFromStorage = (): any | null => {
  try {
    const stored = localStorage.getItem('plusgospel_cart');
    if (stored) {
      const data = JSON.parse(stored);
      return {
        ...data,
        lastUpdated: new Date(data.lastUpdated)
      };
    }
  } catch (error) {
    console.error('Erro ao carregar carrinho:', error);
  }
  return null;
};

export const clearCartFromStorage = (): void => {
  try {
    localStorage.removeItem('plusgospel_cart');
  } catch (error) {
    console.error('Erro ao limpar carrinho:', error);
  }
};

// Sistema de carrinho abandonado
export const trackCartEvent = (event: CartEvent): void => {
  try {
    const events = getCartEvents();
    events.push(event);
    
    // Manter apenas os últimos 50 eventos
    const recentEvents = events.slice(-50);
    
    localStorage.setItem('plusgospel_cart_events', JSON.stringify(recentEvents));
  } catch (error) {
    console.error('Erro ao rastrear evento:', error);
  }
};

export const getCartEvents = (): CartEvent[] => {
  try {
    const stored = localStorage.getItem('plusgospel_cart_events');
    if (stored) {
      return JSON.parse(stored).map((event: any) => ({
        ...event,
        timestamp: new Date(event.timestamp)
      }));
    }
  } catch (error) {
    console.error('Erro ao carregar eventos:', error);
  }
  return [];
};

export const detectAbandonedCart = (): boolean => {
  const events = getCartEvents();
  if (events.length === 0) return false;

  const lastEvent = events[events.length - 1];
  const timeSinceLastActivity = Date.now() - lastEvent.timestamp.getTime();
  const abandonmentThreshold = SHIPPING_CONFIG.ABANDONMENT_TIME * 60 * 1000; // em ms

  return timeSinceLastActivity > abandonmentThreshold;
};

// Estimativa de entrega
export const calculateDeliveryEstimate = (shippingDays: number, zipCode?: string): string => {
  const today = new Date();
  let deliveryDate = new Date(today);
  
  // Adicionar dias úteis
  let addedDays = 0;
  while (addedDays < shippingDays) {
    deliveryDate.setDate(deliveryDate.getDate() + 1);
    
    // Pular fins de semana (0 = domingo, 6 = sábado)
    if (deliveryDate.getDay() !== 0 && deliveryDate.getDay() !== 6) {
      addedDays++;
    }
  }

  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };

  return deliveryDate.toLocaleDateString('pt-BR', options);
};