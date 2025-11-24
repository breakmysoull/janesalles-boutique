import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, MapPin, Truck, Clock, Check } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatZipCode } from '@/lib/cart';

export function ShippingCalculator() {
  const [cep, setCep] = useState('');
  const { 
    shippingOptions, 
    selectedShipping, 
    calculateShippingOptions, 
    selectShippingOption,
    getDeliveryEstimate,
    isLoading 
  } = useCart();

  const handleCalculateShipping = async () => {
    if (!cep.trim()) return;
    
    const formattedCep = formatZipCode(cep);
    if (formattedCep) {
      await calculateShippingOptions(formattedCep);
    }
  };

  const handleCepChange = (value: string) => {
    // Remover caracteres não numéricos
    const numericValue = value.replace(/\D/g, '');
    
    // Aplicar máscara de CEP
    if (numericValue.length <= 8) {
      const formatted = numericValue.replace(/(\d{5})(\d{3})/, '$1-$2');
      setCep(formatted);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCalculateShipping();
    }
  };

  const deliveryEstimate = getDeliveryEstimate();

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Digite seu CEP"
            value={cep}
            onChange={(e) => handleCepChange(e.target.value)}
            onKeyPress={handleKeyPress}
            className="pl-10"
            maxLength={9}
          />
        </div>
        <Button 
          onClick={handleCalculateShipping}
          disabled={cep.length < 9 || isLoading}
          className="min-w-[120px]"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Calculando
            </>
          ) : (
            'Calcular Frete'
          )}
        </Button>
      </div>

      {shippingOptions.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-sm text-gray-700">Opções de Entrega:</h4>
          
          {shippingOptions.map((option) => (
            <Card 
              key={option.id}
              className={`cursor-pointer transition-all ${
                selectedShipping?.id === option.id 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => selectShippingOption(option)}
            >
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100">
                      <Truck className="h-4 w-4 text-blue-600" />
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{option.name}</span>
                        {selectedShipping?.id === option.id && (
                          <Check className="h-4 w-4 text-blue-600" />
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Clock className="h-3 w-3" />
                        <span>{option.estimatedDays} {option.estimatedDays === 1 ? 'dia útil' : 'dias úteis'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-medium">
                      {option.price === 0 ? (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Grátis
                        </Badge>
                      ) : (
                        `R$ ${option.price.toFixed(2)}`
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {deliveryEstimate && (
            <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <Clock className="h-4 w-4" />
                <span>Estimativa de entrega: {deliveryEstimate}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Informações sobre frete grátis */}
      <div className="text-xs text-gray-500 space-y-1">
        <p>💡 Frete grátis para compras acima de R$ 199,00</p>
        <p>📦 Entregas de segunda a sexta-feira</p>
        <p>🚚 Não entregamos em finais de semana e feriados</p>
      </div>
    </div>
  );
}