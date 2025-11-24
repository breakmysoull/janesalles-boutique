import { Product } from '@/types/product';

const PRODUCTS_KEY = 'uaufashion_products';

export function getStoredProducts(): Product[] | null {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function setStoredProducts(products: Product[]): void {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  } catch {
    // Ignore write errors (private mode etc.)
  }
}

export function getProductsWithFallback(fallback: Product[]): Product[] {
  return getStoredProducts() ?? fallback;
}

export function ensureStoreInitialized(fallback: Product[]): void {
  const existing = getStoredProducts();
  if (!existing) {
    setStoredProducts(fallback);
  }
}

export function clearProductStore(): void {
  try {
    localStorage.removeItem(PRODUCTS_KEY);
  } catch {
    // noop
  }
}

