import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/CartContext';
import { ShippingCalculator } from './ShippingCalculator';
import { CouponInput } from './CouponInput';
import { DeliveryEstimate } from './DeliveryEstimate';
import { Package, Truck, Tag, Gift } from 'lucide-react';

export function CartSummary() {
  const { 
    cartSummary, 
    appliedCoupon, 
    selectedShipping,
    getItemCount 
  } = useCart();

  const itemCount = getItemCount();

  if (itemCount === 0) {
    return null;
  }

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle className="text-lg">Resumo do Pedido</CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Resumo dos itens */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'itens'})</span>
            <span>R$ {cartSummary.subtotal.toFixed(2)}</span>
          </div>
          
          {cartSummary.weight > 0 && (
            <div className="flex justify-between text-xs text-gray-600">
              <span>Peso total</span>
              <span>{cartSummary.weight.toFixed(2)} kg</span>
            </div>
          )}
        </div>

        <Separator />

        {/* Calculadora de frete */}
        <div>
          <h4 className="font-medium text-sm mb-3">Calcular Frete e Prazo</h4>
          <ShippingCalculator />
        </div>

        {selectedShipping && (
          <>
            <Separator />
            <div className="flex justify-between text-sm">
              <span>Frete ({selectedShipping.name})</span>
              <span>
                {selectedShipping.price === 0 ? (
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Grátis
                  </Badge>
                ) : (
                  `R$ ${selectedShipping.price.toFixed(2)}`
                )}
              </span>
            </div>
          </>
        )}

        <Separator />

        {/* Cupom de desconto */}
        <div>
          <h4 className="font-medium text-sm mb-3">Cupom de Desconto</h4>
          <CouponInput />
        </div>

        {appliedCoupon && cartSummary.discount > 0 && (
          <>
            <Separator />
            <div className="flex justify-between text-sm text-green-600">
              <span>Desconto ({appliedCoupon.code})</span>
              <span>-R$ {cartSummary.discount.toFixed(2)}</span>
            </div>
          </>
        )}

        <Separator />

        {/* Total */}
        <div className="space-y-2">
          <div className="flex justify-between font-semibold text-lg">
            <span>Total</span>
            <span className="text-blue-600">R$ {cartSummary.total.toFixed(2)}</span>
          </div>
          
          {cartSummary.savings > 0 && (
            <div className="text-xs text-green-600 text-right">
              Você economizou R$ {cartSummary.savings.toFixed(2)}
            </div>
          )}
        </div>

        {/* Estimativa de Entrega */}
        <DeliveryEstimate />

        {/* Informações adicionais */}
        <div className="text-xs text-gray-500 space-y-1 pt-2 border-t">
          <p>✅ Compra 100% segura</p>
          <p>🔄 Troca grátis em até 30 dias</p>
          <p>📞 Atendimento especializado</p>
          {cartSummary.subtotal >= 199 && (
            <p className="text-green-600 font-medium">🎉 Você ganhou frete grátis!</p>
          )}
          {cartSummary.subtotal < 199 && (
            <p className="text-blue-600">
              💡 Faltam R$ {(199 - cartSummary.subtotal).toFixed(2)} para frete grátis
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}