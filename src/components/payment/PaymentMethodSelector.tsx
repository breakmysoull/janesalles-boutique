import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Building2, CreditCard } from 'lucide-react';
import { PaymentMethod } from '../../types/payment';
import { cn } from '../../lib/utils';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod;
  onMethodChange: (method: PaymentMethod) => void;
  availableMethods?: PaymentMethod[];
}

// Simplified payment methods focusing on Mercado Pago
const paymentMethods = [
  {
    id: 'mercadopago' as PaymentMethod,
    name: 'Mercado Pago',
    description: 'Checkout seguro com múltiplas opções de pagamento',
    icon: Building2,
    popular: true,
    installments: true,
    redirect: true,
  },
];

export function PaymentMethodSelector({
  selectedMethod,
  onMethodChange,
  availableMethods = ['mercadopago'],
}: PaymentMethodSelectorProps) {
  const filteredMethods = paymentMethods.filter(method => 
    availableMethods.includes(method.id)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <CreditCard className="h-5 w-5" />
          <span>Método de Pagamento</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {filteredMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;
          
          return (
            <div
              key={method.id}
              className={cn(
                "relative flex items-center space-x-4 p-4 border rounded-lg cursor-pointer transition-colors",
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
              onClick={() => onMethodChange(method.id)}
            >
              <div className="flex items-center space-x-3 flex-1">
                <Icon className="h-6 w-6 text-muted-foreground" />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-medium">{method.name}</h3>
                    {method.popular && (
                      <Badge variant="secondary" className="text-xs">
                        Recomendado
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {method.description}
                  </p>
                  <div className="flex items-center space-x-4 mt-1">
                    {method.installments && (
                      <span className="text-xs text-green-600">
                        ✓ Parcelamento disponível
                      </span>
                    )}
                    {method.redirect && (
                      <span className="text-xs text-blue-600">
                        ✓ Checkout seguro
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className={cn(
                "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                isSelected
                  ? "border-primary bg-primary"
                  : "border-muted-foreground"
              )}>
                {isSelected && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
            </div>
          );
        })}
        
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <Building2 className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium">Checkout Seguro</p>
              <p className="text-xs mt-1">
                Você será redirecionado para o ambiente seguro do Mercado Pago para finalizar sua compra.
                Aceita cartões de crédito, débito, PIX e outros métodos de pagamento.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}