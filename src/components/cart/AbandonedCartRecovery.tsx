import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useAbandonedCart } from '@/lib/abandonedCart';
import { AbandonedCart } from '@/types/cart';
import { ShoppingCart, Clock, Gift } from 'lucide-react';
import { toast } from 'sonner';

export const AbandonedCartRecovery: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { addToCart, clearCart } = useCart();
  const { recoverCart, markAsRecovered } = useAbandonedCart();
  const [abandonedCart, setAbandonedCart] = useState<AbandonedCart | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);

  const recoveryId = searchParams.get('recover');

  useEffect(() => {
    if (recoveryId) {
      const cart = recoverCart(recoveryId);
      if (cart && !cart.recovered) {
        setAbandonedCart(cart);
      } else if (cart?.recovered) {
        toast.info('Este carrinho já foi recuperado anteriormente.');
      } else {
        toast.error('Carrinho não encontrado ou expirado.');
      }
    }
  }, [recoveryId, recoverCart]);

  const handleRecoverCart = async () => {
    if (!abandonedCart) return;

    setIsRecovering(true);
    try {
      // Limpar carrinho atual
      clearCart();

      // Adicionar itens do carrinho abandonado
      for (const item of abandonedCart.items) {
        await addToCart(item.id, item.quantity);
      }

      // Marcar como recuperado
      markAsRecovered(abandonedCart.id);

      toast.success('Carrinho recuperado com sucesso! 🎉');
      
      // Remover parâmetro da URL
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('recover');
      window.history.replaceState({}, '', newUrl.toString());
      
      setAbandonedCart(null);
    } catch (error) {
      console.error('Erro ao recuperar carrinho:', error);
      toast.error('Erro ao recuperar carrinho. Tente novamente.');
    } finally {
      setIsRecovering(false);
    }
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutos atrás`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hora${hours > 1 ? 's' : ''} atrás`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} dia${days > 1 ? 's' : ''} atrás`;
    }
  };

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  if (!abandonedCart) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6 mb-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-purple-600" />
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              Carrinho Abandonado Encontrado!
            </h3>
            <Gift className="w-5 h-5 text-purple-600" />
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
            <Clock className="w-4 h-4" />
            <span>Criado {formatTimeAgo(abandonedCart.createdAt)}</span>
          </div>

          <div className="space-y-3 mb-4">
            <p className="text-gray-700">
              Você tinha <strong>{abandonedCart.items.length} item{abandonedCart.items.length > 1 ? 's' : ''}</strong> no seu carrinho:
            </p>
            
            <div className="bg-white rounded-lg p-4 space-y-2">
              {abandonedCart.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center text-sm">
                  <span className="text-gray-700">
                    {item.name} x{item.quantity}
                  </span>
                  <span className="font-medium text-gray-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between items-center font-semibold">
                  <span>Total:</span>
                  <span className="text-purple-600">
                    {formatPrice(abandonedCart.totalValue)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                Oferta Especial: Use o cupom <code className="bg-yellow-200 px-1 rounded">VOLTA10</code> e ganhe 10% de desconto!
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleRecoverCart}
              disabled={isRecovering}
              className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isRecovering ? 'Recuperando...' : 'Recuperar Carrinho'}
            </button>
            
            <button
              onClick={() => setAbandonedCart(null)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Dispensar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};