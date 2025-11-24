export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: ProductCategory;
  sizes: Size[];
  colors: Color[];
  featured: boolean;
  bestseller: boolean;
  new: boolean;
  stock: number;
  inStock?: boolean; // Compatibilidade com código existente
  fabric?: string;
  measurements?: string;
  care?: string;
  slug: string;
  sku?: string;
  isActive?: boolean;
  tags?: string[];
  weight?: number; // Para cálculo de frete
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export type ProductCategoryType = "vestidos" | "blusas" | "saias" | "conjuntos" | "acessorios";

export interface Size {
  size: string;
  available: boolean;
}

export type SizeType = "PP" | "P" | "M" | "G" | "GG" | "XGG" | "44" | "46" | "48" | "50" | "52" | "54" | "56" | "58" | "60";

export interface Color {
  name: string;
  hex: string;
  available: boolean;
}

export type ColorType = "Branco" | "Preto" | "Azul" | "Rosa" | "Vermelho" | "Verde" | "Amarelo" | "Roxo" | "Cinza" | "Marrom";

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role?: 'admin' | 'customer';
  addresses: Address[];
  orders: Order[];
}

export interface Address {
  id: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  subtotal: number;
  shipping: number;
  discount: number;
  status: OrderStatus;
  createdAt: Date;
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  trackingCode?: string;
}

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'credit_card' | 'pix' | 'boleto' | 'paypal';