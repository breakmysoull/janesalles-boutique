import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/CartContext';
import { ShoppingBag, Trash2, CreditCard, Eye } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function CartDropdown() {
  const { items, getItemCount, getCartTotal, removeFromCart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const itemCount = getItemCount();
  const total = getCartTotal();

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Abrir mini carrinho"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls="cart-dropdown"
        >
          <ShoppingBag className="h-5 w-5" />
          {itemCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-primary text-primary-foreground">
              {itemCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent
        align="end"
        className="w-80 p-0"
        id="cart-dropdown"
        role="dialog"
        aria-modal={false}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            setIsOpen(false);
          }
        }}
      >
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-3">
            Carrinho ({itemCount} {itemCount === 1 ? 'item' : 'itens'})
          </h3>
          
          {itemCount === 0 ? (
            <div className="text-center py-8">
              <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">Seu carrinho está vazio</p>
              <Button asChild size="sm" onClick={handleLinkClick}>
                <Link to="/catalogo">Continuar comprando</Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Lista de itens (máximo 3 para não ficar muito grande) */}
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {items.slice(0, 3).map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedSize || 'no-size'}-${item.selectedColor || 'no-color'}`}
                    className="flex items-center space-x-3 p-2 rounded-lg border"
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">
                        {item.product.name}
                      </h4>
                      <div className="text-xs text-muted-foreground">
                        {item.selectedSize && `${item.selectedSize} • `}
                        {item.selectedColor}
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm font-semibold">
                          {item.quantity}x R$ {(item.product.price || 0).toFixed(2)}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromCart(
                              item.product.id,
                              item.selectedSize,
                              item.selectedColor
                            );
                          }}
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {items.length > 3 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{items.length - 3} item(s) adicional(is)
                  </p>
                )}
              </div>

              <Separator className="my-4" />

              {/* Total */}
              <div className="flex justify-between items-center mb-4">
                <span className="font-semibold">Total:</span>
                <span className="font-bold text-lg">R$ {total.toFixed(2)}</span>
              </div>

              {/* Botões de ação */}
              <div className="space-y-2">
                <Button asChild size="sm" className="w-full bg-gradient-primary" onClick={handleLinkClick}>
                  <Link to="/checkout">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Finalizar Compra
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="w-full" onClick={handleLinkClick}>
                  <Link to="/carrinho">
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Carrinho Completo
                  </Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
