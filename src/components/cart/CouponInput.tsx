import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, Tag, X } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

export function CouponInput() {
  const [couponCode, setCouponCode] = useState('');
  const { appliedCoupon, applyCoupon, removeCoupon, isLoading } = useCart();

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    const success = await applyCoupon(couponCode);
    if (success) {
      setCouponCode('');
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleApplyCoupon();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Digite seu cupom de desconto"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            onKeyPress={handleKeyPress}
            className="pl-10"
            disabled={isLoading || !!appliedCoupon}
          />
        </div>
        <Button 
          onClick={handleApplyCoupon}
          disabled={!couponCode.trim() || isLoading || !!appliedCoupon}
          className="min-w-[100px]"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Aplicando
            </>
          ) : (
            'Aplicar'
          )}
        </Button>
      </div>

      {appliedCoupon && (
        <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              {appliedCoupon.code}
            </Badge>
            <span className="text-sm text-green-700">
              Desconto de {appliedCoupon.type === 'percentage' 
                ? `${appliedCoupon.value}%` 
                : `R$ ${appliedCoupon.value.toFixed(2)}`
              } aplicado
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRemoveCoupon}
            className="text-green-700 hover:text-green-800 hover:bg-green-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Cupons de exemplo para demonstração */}
      <div className="text-xs text-gray-500">
        <p className="mb-1">Cupons de teste disponíveis:</p>
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline" className="text-xs">DESCONTO10</Badge>
          <Badge variant="outline" className="text-xs">FRETEGRATIS</Badge>
          <Badge variant="outline" className="text-xs">BEMVINDO20</Badge>
          <Badge variant="outline" className="text-xs">NATAL2024</Badge>
        </div>
      </div>
    </div>
  );
}