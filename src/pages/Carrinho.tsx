import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartSummary } from '@/components/cart/CartSummary';
import { AbandonedCartRecovery } from '@/components/cart/AbandonedCartRecovery';

const Carrinho = () => {
  const { items, getItemCount, updateQuantity, removeFromCart, clearCart } = useCart();

  if (getItemCount() === 0) {
    return (
      <PageLayout title="Carrinho" description="Seu carrinho de compras">
        <div className="text-center py-16">
          <ShoppingBag className="h-24 w-24 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Seu carrinho está vazio</h2>
          <p className="text-muted-foreground mb-6">
            Que tal dar uma olhada em nossa coleção?
          </p>
          <Button asChild size="lg">
            <Link to="/catalogo">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Continuar comprando
            </Link>
          </Button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Carrinho" description="Revise seus itens antes de finalizar">
      {/* Componente de recuperação de carrinho abandonado */}
      <AbandonedCartRecovery />
      
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Lista de Itens */}
        <div className="lg:col-span-2">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Seus itens ({getItemCount()})</h2>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={clearCart}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Limpar carrinho
              </Button>
            </div>

            {/* Itens do Carrinho */}
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={`${item.product.id}-${item.selectedSize || 'no-size'}-${item.selectedColor || 'no-color'}-${index}`} 
                     className="flex items-center space-x-4 bg-card p-6 rounded-lg border">
                  <img 
                    src={item.product.images[0]} 
                    alt={item.product.name} 
                    className="w-24 h-24 object-cover rounded-lg" 
                  />
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{item.product.name}</h3>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                      <span>Tamanho: {item.selectedSize}</span>
                      <span>•</span>
                      <span>Cor: {item.selectedColor}</span>
                    </div>
                    <p className="text-lg font-bold mt-2">
                      R$ {(item.product.price || 0).toFixed(2)}
                    </p>
                  </div>

                  {/* Controles de Quantidade */}
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(
                        item.product.id, 
                        item.selectedSize, 
                        item.selectedColor, 
                        item.quantity - 1
                      )}
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    
                    <span className="w-12 text-center font-semibold">
                      {item.quantity}
                    </span>
                    
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(
                        item.product.id, 
                        item.selectedSize, 
                        item.selectedColor, 
                        item.quantity + 1
                      )}
                      disabled={item.quantity >= item.product.stock}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Preço Total do Item */}
                  <div className="text-right">
                    <p className="font-bold text-lg">
                      R$ {((item.product.price || 0) * item.quantity).toFixed(2)}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromCart(
                        item.product.id, 
                        item.selectedSize, 
                        item.selectedColor
                      )}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remover
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Resumo do Pedido */}
        <div className="lg:col-span-1">
          <CartSummary />
          
          {/* Botão de Finalizar Compra */}
          <div className="mt-6">
            <Button asChild size="lg" className="w-full">
              <Link to="/checkout">
                Finalizar Compra
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Carrinho;
