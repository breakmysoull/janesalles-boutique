import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Product } from '@/types/product';

interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
  addedAt: Date;
}

export function useWishlist() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Carregar wishlist do localStorage
  useEffect(() => {
    if (user) {
      const savedWishlist = localStorage.getItem(`wishlist_${user.id}`);
      if (savedWishlist) {
        try {
          setWishlist(JSON.parse(savedWishlist));
        } catch (error) {
          console.error('Erro ao carregar wishlist:', error);
          setWishlist([]);
        }
      }
    } else {
      setWishlist([]);
    }
  }, [user]);

  // Salvar wishlist no localStorage
  const saveWishlist = (newWishlist: WishlistItem[]) => {
    if (user) {
      localStorage.setItem(`wishlist_${user.id}`, JSON.stringify(newWishlist));
    }
  };

  // Adicionar produto à wishlist
  const addToWishlist = async (product: Product) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    setIsLoading(true);
    try {
      const newItem: WishlistItem = {
        id: `${user.id}_${product.id}`,
        productId: product.id,
        product,
        addedAt: new Date()
      };

      const newWishlist = [...wishlist, newItem];
      setWishlist(newWishlist);
      saveWishlist(newWishlist);
    } catch (error) {
      console.error('Erro ao adicionar à wishlist:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Remover produto da wishlist
  const removeFromWishlist = async (productId: string) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    setIsLoading(true);
    try {
      const newWishlist = wishlist.filter(item => item.productId !== productId);
      setWishlist(newWishlist);
      saveWishlist(newWishlist);
    } catch (error) {
      console.error('Erro ao remover da wishlist:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Alternar produto na wishlist
  const toggleWishlist = async (product: Product) => {
    const isInWishlist = wishlist.some(item => item.productId === product.id);
    
    if (isInWishlist) {
      await removeFromWishlist(product.id);
    } else {
      await addToWishlist(product);
    }
  };

  // Verificar se produto está na wishlist
  const isInWishlist = (productId: string) => {
    return wishlist.some(item => item.productId === productId);
  };

  // Obter contagem de itens na wishlist
  const getWishlistCount = () => {
    return wishlist.length;
  };

  // Limpar wishlist
  const clearWishlist = () => {
    setWishlist([]);
    if (user) {
      localStorage.removeItem(`wishlist_${user.id}`);
    }
  };

  return {
    wishlist,
    isLoading,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    getWishlistCount,
    clearWishlist,
    isWishlisted: isInWishlist
  };
}