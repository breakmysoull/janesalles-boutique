import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem as CartItemType, CartState, CartSummary, ShippingOption, Coupon, ShippingAddress, FreightCalculationRequest, CouponValidationRequest, CartEvent } from '@/types/cart';
import { Product } from '@/types/product';
import { toast } from '@/hooks/use-toast';
import { calculateCartSummary, calculateShipping, validateCoupon, saveCartToStorage, loadCartFromStorage, clearCartFromStorage, generateSessionId, trackCartEvent, detectAbandonedCart, calculateDeliveryEstimate, SHIPPING_CONFIG } from '@/lib/cart';
import { abandonedCartManager } from '@/lib/abandonedCart';

// Interface interna para o item do carrinho no contexto
interface InternalCartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

interface CartContextType {
  // Estado do carrinho
  items: InternalCartItem[];
  sessionId: string;
  shippingAddress: ShippingAddress | null;
  appliedCoupon: Coupon | null;
  shippingOptions: ShippingOption[];
  selectedShipping: ShippingOption | null;
  cartSummary: CartSummary;
  isLoading: boolean;
  
  // Ações básicas do carrinho
  addToCart: (product: Product, quantity: number, size: string, color: string) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
  
  // Funcionalidades avançadas
  setShippingAddress: (address: ShippingAddress) => void;
  calculateShippingOptions: (cep: string) => Promise<void>;
  selectShippingOption: (option: ShippingOption) => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  
  // Utilitários
  getCartTotal: () => number;
  getItemCount: () => number;
  getDeliveryEstimate: () => string | null;
  
  // Analytics e abandono
  trackEvent: (event: CartEvent) => void;
  checkAbandonedCart: () => void;
  setUserEmail: (email: string) => void;
  getUserEmail: () => string | undefined;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  // Estados básicos
  const [items, setItems] = useState<InternalCartItem[]>([]);
  const [sessionId] = useState<string>(() => generateSessionId());
  const [shippingAddress, setShippingAddressState] = useState<ShippingAddress | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userEmail, setUserEmailState] = useState<string | undefined>(undefined);

  // Carregar dados do localStorage na inicialização
  useEffect(() => {
    const savedCart = loadCartFromStorage();
    if (savedCart && savedCart.items) {
      // Converter CartItemType de volta para InternalCartItem
      const internalItems: InternalCartItem[] = savedCart.items.map((item: CartItemType) => ({
        product: {
          id: item.productId,
          name: item.name,
          price: item.price,
          originalPrice: item.originalPrice,
          images: [item.image],
          weight: item.weight
        } as Product,
        quantity: item.quantity,
        selectedSize: item.size,
        selectedColor: item.color || ''
      }));
      
      setItems(internalItems);
      setShippingAddressState(savedCart.shippingAddress);
      setAppliedCoupon(savedCart.appliedCoupon);
      setSelectedShipping(savedCart.selectedShipping);
    }
  }, []);

  // Calcular resumo do carrinho
  const cartItemsForSummary: CartItemType[] = items.map(item => ({
    id: item.product.id,
    productId: item.product.id,
    name: item.product.name,
    price: item.product.price,
    originalPrice: item.product.originalPrice,
    image: item.product.images[0] || '',
    size: item.selectedSize,
    color: item.selectedColor,
    quantity: item.quantity,
    weight: item.product.weight || 0.5
  }));
  
  const cartSummary = calculateCartSummary(cartItemsForSummary, appliedCoupon, selectedShipping);

  // Salvar no localStorage sempre que o carrinho mudar
  useEffect(() => {
    const cartState: CartState = {
      items: items.map(item => ({
        id: item.product.id,
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        originalPrice: item.product.originalPrice,
        image: item.product.images[0] || '',
        size: item.selectedSize,
        color: item.selectedColor,
        quantity: item.quantity,
        weight: item.product.weight || 0.5
      })),
      summary: cartSummary,
      sessionId,
      shippingAddress: shippingAddress || undefined,
      availableShippingOptions: shippingOptions,
      appliedCoupon,
      selectedShipping,
      isLoading,
      lastUpdated: new Date()
    };
    saveCartToStorage(cartState);
  }, [items, sessionId, shippingAddress, appliedCoupon, selectedShipping, cartSummary, shippingOptions, isLoading]);

  const addToCart = (product: Product, quantity: number, size: string, color: string) => {
    setItems(prev => {
      const existingItem = prev.find(
        item => item.product.id === product.id && 
        item.selectedSize === size && 
        item.selectedColor === color
      );

      // Verificar se a quantidade total não excede o estoque
      const currentQuantity = existingItem ? existingItem.quantity : 0;
      const totalQuantity = currentQuantity + quantity;
      
      if (totalQuantity > product.stock) {
        toast({
          title: "Estoque insuficiente",
          description: `Apenas ${product.stock} unidades disponíveis. Você já tem ${currentQuantity} no carrinho.`,
          variant: "destructive",
        });
        return prev;
      }

      if (existingItem) {
        const updatedItems = prev.map(item =>
          item.product.id === product.id && 
          item.selectedSize === size && 
          item.selectedColor === color
            ? { ...item, quantity: totalQuantity }
            : item
        );
        
        // Rastrear evento
        trackCartEvent({
          type: 'item_updated',
          sessionId,
          productId: product.id,
          quantity: totalQuantity,
          timestamp: new Date().toISOString()
        });
        
        return updatedItems;
      }

      // Rastrear evento de adição
      trackCartEvent({
        type: 'item_added',
        sessionId,
        productId: product.id,
        quantity,
        timestamp: new Date().toISOString()
      });

      return [...prev, { 
        product, 
        quantity, 
        selectedSize: size, 
        selectedColor: color 
      }];
    });

    toast({
      title: "Produto adicionado!",
      description: `${product.name} foi adicionado ao carrinho.`,
    });
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setItems(prev => {
      const itemToRemove = prev.find(
        item => item.product.id === productId && 
        item.selectedSize === size && 
        item.selectedColor === color
      );

      if (itemToRemove) {
        // Rastrear evento de remoção
        trackCartEvent({
          type: 'item_removed',
          sessionId,
          productId,
          quantity: itemToRemove.quantity,
          timestamp: new Date().toISOString()
        });
      }

      return prev.filter(
        item => !(item.product.id === productId && 
        item.selectedSize === size && 
        item.selectedColor === color)
      );
    });
  };

  const updateQuantity = (productId: string, size: string, color: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }

    setItems(prev => {
      const item = prev.find(
        item => item.product.id === productId && 
        item.selectedSize === size && 
        item.selectedColor === color
      );

      // Verificar se a nova quantidade não excede o estoque
      if (item && quantity > item.product.stock) {
        toast({
          title: "Estoque insuficiente",
          description: `Apenas ${item.product.stock} unidades disponíveis em estoque.`,
          variant: "destructive",
        });
        return prev;
      }

      const updatedItems = prev.map(item =>
        item.product.id === productId && 
        item.selectedSize === size && 
        item.selectedColor === color
          ? { ...item, quantity }
          : item
      );

      // Rastrear evento de atualização
      trackCartEvent({
        type: 'item_updated',
        sessionId,
        productId,
        quantity,
        timestamp: new Date().toISOString()
      });

      return updatedItems;
    });
  };

  const clearCart = () => {
    // Rastrear evento de limpeza
    trackCartEvent({
      type: 'cart_cleared',
      sessionId,
      timestamp: new Date().toISOString()
    });

    setItems([]);
    setAppliedCoupon(null);
    setSelectedShipping(null);
    setShippingOptions([]);
    clearCartFromStorage();
  };

  // Funcionalidades avançadas
  const setShippingAddress = (address: ShippingAddress) => {
    setShippingAddressState(address);
    
    // Limpar opções de frete anteriores
    setShippingOptions([]);
    setSelectedShipping(null);
    
    // Calcular automaticamente as opções de frete
    if (address.zipCode && items.length > 0) {
      calculateShippingOptions(address.zipCode);
    }
  };

  const calculateShippingOptions = async (cep: string) => {
    if (!cep || items.length === 0) return;
    
    setIsLoading(true);
    
    try {
      const totalWeight = items.reduce((total, item) => total + (item.product.weight || 0.5), 0);
      const totalValue = items.reduce((total, item) => total + (item.product.price * item.quantity), 0);
      
      // Converter CartItem para CartItemType para a API
      const cartItems: CartItemType[] = items.map(item => ({
        id: item.product.id,
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        originalPrice: item.product.originalPrice,
        image: item.product.images[0] || '',
        size: item.selectedSize,
        color: item.selectedColor,
        quantity: item.quantity,
        weight: item.product.weight || 0.5
      }));
      
      const request: FreightCalculationRequest = {
        zipCode: cep,
        items: cartItems,
        totalWeight,
        totalValue
      };
      
      const response = await calculateShipping(request);
      
      if (response.success) {
        setShippingOptions(response.options);
        
        // Selecionar automaticamente a opção mais barata se não houver seleção
        if (!selectedShipping && response.options.length > 0) {
          const cheapestOption = response.options.reduce((prev, current) => 
            prev.price < current.price ? prev : current
          );
          setSelectedShipping(cheapestOption);
        }
        
        toast({
          title: "Frete calculado!",
          description: `${response.options.length} opções de entrega disponíveis.`,
        });
      } else {
        toast({
          title: "Erro ao calcular frete",
          description: response.error || "Não foi possível calcular as opções de entrega.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Erro ao calcular frete",
        description: "Não foi possível calcular as opções de entrega.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const selectShippingOption = (option: ShippingOption) => {
    setSelectedShipping(option);
    
    toast({
      title: "Opção de entrega selecionada",
      description: `${option.name} - ${option.estimatedDays} ${option.estimatedDays === 1 ? 'dia útil' : 'dias úteis'}`,
    });
  };

  const applyCoupon = async (code: string): Promise<boolean> => {
    if (!code.trim()) return false;
    
    setIsLoading(true);
    
    try {
      // Converter CartItem para CartItemType para a API
      const cartItems: CartItemType[] = items.map(item => ({
        id: item.product.id,
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        originalPrice: item.product.originalPrice,
        image: item.product.images[0] || '',
        size: item.selectedSize,
        color: item.selectedColor,
        quantity: item.quantity,
        weight: item.product.weight || 0.5
      }));
      
      const request: CouponValidationRequest = {
        code,
        orderValue: cartSummary.subtotal,
        items: cartItems
      };
      
      const response = await validateCoupon(request);
      
      if (response.success && response.coupon) {
        setAppliedCoupon(response.coupon);
        
        toast({
          title: "Cupom aplicado!",
          description: `Desconto de ${response.coupon.type === 'percentage' ? `${response.coupon.value}%` : `R$ ${response.coupon.value.toFixed(2)}`} aplicado.`,
        });
        
        return true;
      } else {
        toast({
          title: "Cupom inválido",
          description: response.error || "O cupom informado não é válido ou expirou.",
          variant: "destructive"
        });
        
        return false;
      }
    } catch (error) {
      toast({
        title: "Erro ao aplicar cupom",
        description: "Não foi possível validar o cupom.",
        variant: "destructive"
      });
      
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    
    toast({
      title: "Cupom removido",
      description: "O desconto foi removido do seu pedido.",
    });
  };

  // Utilitários
  const getCartTotal = () => {
    return cartSummary.total;
  };

  const getItemCount = () => {
    return items.reduce((count, item) => count + item.quantity, 0);
  };

  const getDeliveryEstimate = (): string | null => {
    if (!selectedShipping || !shippingAddress?.zipCode) return null;
    
    return calculateDeliveryEstimate(selectedShipping.estimatedDays, shippingAddress.zipCode);
  };

  // Analytics e abandono
  const trackEvent = (event: CartEvent) => {
    trackCartEvent(event);
  };

  const checkAbandonedCart = () => {
    if (items.length > 0) {
      // Usar o sistema avançado de carrinho abandonado
      abandonedCartManager.detectAbandonedCart(sessionId, items, userEmail);
    }
  };

  const setUserEmail = (email: string) => {
    setUserEmailState(email);
  };

  const getUserEmail = () => {
    return userEmail;
  };

  return (
    <CartContext.Provider
      value={{
        // Estado do carrinho
        items,
        sessionId,
        shippingAddress,
        appliedCoupon,
        shippingOptions,
        selectedShipping,
        cartSummary,
        isLoading,
        
        // Ações básicas do carrinho
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        
        // Funcionalidades avançadas
        setShippingAddress,
        calculateShippingOptions,
        selectShippingOption,
        applyCoupon,
        removeCoupon,
        
        // Utilitários
        getCartTotal,
        getItemCount,
        getDeliveryEstimate,
        
        // Analytics e abandono
        trackEvent,
        checkAbandonedCart,
        setUserEmail,
        getUserEmail,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};