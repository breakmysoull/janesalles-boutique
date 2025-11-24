import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { 
  CreditCard, 
  TrendingUp, 
  Calculator,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { InstallmentOption } from '../../types/payment';
import { cn } from '../../lib/utils';

interface InstallmentSelectorProps {
  amount: number;
  maxInstallments?: number;
  minInstallmentAmount?: number;
  interestRates?: { [key: number]: number };
  onInstallmentChange: (installment: InstallmentOption) => void;
  className?: string;
}

export function InstallmentSelector({
  amount,
  maxInstallments = 12,
  minInstallmentAmount = 20,
  interestRates = {
    1: 0,
    2: 0,
    3: 0,
    4: 2.99,
    5: 3.99,
    6: 4.99,
    7: 5.99,
    8: 6.99,
    9: 7.99,
    10: 8.99,
    11: 9.99,
    12: 10.99,
  },
  onInstallmentChange,
  className,
}: InstallmentSelectorProps) {
  const [selectedInstallment, setSelectedInstallment] = useState<InstallmentOption | null>(null);
  const [installmentOptions, setInstallmentOptions] = useState<InstallmentOption[]>([]);

  // Calculate installment options
  useEffect(() => {
    const options: InstallmentOption[] = [];

    for (let installments = 1; installments <= maxInstallments; installments++) {
      const interestRate = interestRates[installments] || 0;
      
      // Calculate installment amount with compound interest
      let installmentAmount: number;
      let totalAmount: number;
      
      if (interestRate === 0) {
        // No interest
        installmentAmount = amount / installments;
        totalAmount = amount;
      } else {
        // Compound interest calculation
        const monthlyRate = interestRate / 100;
        const factor = Math.pow(1 + monthlyRate, installments);
        installmentAmount = (amount * monthlyRate * factor) / (factor - 1);
        totalAmount = installmentAmount * installments;
      }

      // Check if installment meets minimum amount requirement
      if (installmentAmount >= minInstallmentAmount) {
        options.push({
          number: installments,
          amount: installmentAmount,
          totalAmount,
          interestRate,
          interestFree: interestRate === 0,
        });
      }
    }

    setInstallmentOptions(options);

    // Auto-select first option (1x without interest)
    if (options.length > 0 && !selectedInstallment) {
      const firstOption = options[0];
      setSelectedInstallment(firstOption);
      onInstallmentChange(firstOption);
    }
  }, [amount, maxInstallments, minInstallmentAmount, interestRates, selectedInstallment, onInstallmentChange]);

  // Handle installment selection
  const handleInstallmentSelect = (option: InstallmentOption) => {
    setSelectedInstallment(option);
    onInstallmentChange(option);
  };

  // Format currency
  const formatCurrency = (value: number): string => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  // Get installment description
  const getInstallmentDescription = (option: InstallmentOption): string => {
    if (option.number === 1) {
      return 'À vista';
    }
    
    if (!option.interestFree) {
      return `${option.number}x de ${formatCurrency(option.amount)} com juros`;
    }
    
    return `${option.number}x de ${formatCurrency(option.amount)} sem juros`;
  };

  // Get savings amount for cash payment
  const getSavingsAmount = (): number => {
    if (installmentOptions.length < 2) return 0;
    
    const cashOption = installmentOptions[0];
    const maxInstallmentOption = installmentOptions[installmentOptions.length - 1];
    
    return maxInstallmentOption.totalAmount - cashOption.totalAmount;
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calculator className="h-5 w-5" />
          <span>Opções de Parcelamento</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Summary */}
        <div className="bg-muted/50 p-4 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Valor do produto:</span>
            <span className="text-lg font-bold">
              {formatCurrency(amount)}
            </span>
          </div>
          
          {selectedInstallment && (
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Forma escolhida:</span>
                <span className="text-sm font-medium">
                  {getInstallmentDescription(selectedInstallment)}
                </span>
              </div>
              
              {selectedInstallment && !selectedInstallment.interestFree && (
                 <div className="flex justify-between items-center">
                   <span className="text-sm text-muted-foreground">Total a pagar:</span>
                   <span className="text-sm font-medium text-orange-600">
                     {formatCurrency(selectedInstallment.totalAmount)}
                   </span>
                 </div>
               )}
            </div>
          )}
        </div>

        {/* Cash Payment Highlight */}
        {getSavingsAmount() > 0 && (
          <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
            <div className="flex items-center space-x-2 text-green-800 text-sm">
              <CheckCircle className="h-4 w-4" />
              <span className="font-medium">
                Economize {formatCurrency(getSavingsAmount())} pagando à vista!
              </span>
            </div>
          </div>
        )}

        {/* Installment Options */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Escolha a forma de pagamento:</Label>
          
          <RadioGroup
             value={selectedInstallment?.number.toString()}
             onValueChange={(value) => {
               const option = installmentOptions.find(opt => opt.number === parseInt(value));
               if (option) handleInstallmentSelect(option);
             }}
             className="space-y-2"
           >
            {installmentOptions.map((option) => (
               <div
                 key={option.number}
                 className={cn(
                   "flex items-center space-x-3 p-3 rounded-lg border transition-colors",
                   selectedInstallment?.number === option.number
                     ? "border-primary bg-primary/5"
                     : "border-muted hover:border-muted-foreground/50"
                 )}
               >
                 <RadioGroupItem
                   value={option.number.toString()}
                   id={`installment-${option.number}`}
                 />
                
                <div className="flex-1">
                  <Label
                     htmlFor={`installment-${option.number}`}
                     className="flex items-center justify-between cursor-pointer"
                   >
                     <div className="flex items-center space-x-2">
                       <span className="font-medium">
                         {getInstallmentDescription(option)}
                       </span>
                       
                       {option.number === 1 && (
                         <Badge variant="secondary" className="text-xs">
                           Recomendado
                         </Badge>
                       )}
                       
                       {option.interestFree && option.number > 1 && (
                         <Badge variant="outline" className="text-xs text-green-600">
                           Sem juros
                         </Badge>
                       )}
                     </div>
                     
                     <div className="text-right">
                       <div className="font-bold">
                         {formatCurrency(option.amount)}
                       </div>
                       
                       {!option.interestFree && (
                         <div className="text-xs text-muted-foreground">
                           Total: {formatCurrency(option.totalAmount)}
                         </div>
                       )}
                     </div>
                   </Label>
                </div>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Interest Information */}
         {selectedInstallment && !selectedInstallment.interestFree && (
           <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg">
             <div className="flex items-start space-x-2 text-orange-800 text-sm">
               <TrendingUp className="h-4 w-4 mt-0.5" />
               <div>
                 <div className="font-medium">Informações sobre juros</div>
                 <div className="text-xs mt-1 space-y-1">
                   <div>Taxa de juros: {selectedInstallment.interestRate}% ao mês</div>
                   <div>
                     Acréscimo total: {formatCurrency(selectedInstallment.totalAmount - amount)}
                   </div>
                 </div>
               </div>
             </div>
           </div>
         )}

        {/* Payment Methods Info */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Métodos aceitos para parcelamento:</Label>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center space-x-2 p-2 bg-muted/30 rounded">
              <CreditCard className="h-4 w-4 text-blue-600" />
              <span className="text-sm">Cartão de Crédito</span>
            </div>
            
            <div className="flex items-center space-x-2 p-2 bg-muted/30 rounded">
              <CreditCard className="h-4 w-4 text-green-600" />
              <span className="text-sm">Cartão de Débito</span>
            </div>
          </div>
        </div>

        {/* Important Notes */}
        <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
          <div className="flex items-start space-x-2 text-blue-800 text-sm">
            <AlertCircle className="h-4 w-4 mt-0.5" />
            <div>
              <div className="font-medium">Informações importantes</div>
              <ul className="text-xs mt-1 space-y-1">
                <li>• Parcelamento sujeito à aprovação do cartão</li>
                <li>• Juros aplicados conforme tabela da operadora</li>
                <li>• Primeira parcela debitada na confirmação</li>
                <li>• Demais parcelas nas datas subsequentes</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Calculation Details */}
         {selectedInstallment && selectedInstallment.number > 1 && (
           <div className="space-y-2">
             <Label className="text-sm font-medium">Detalhamento das parcelas:</Label>
             
             <div className="bg-muted/30 p-3 rounded-lg">
               <div className="grid grid-cols-2 gap-4 text-sm">
                 <div>
                   <span className="text-muted-foreground">Número de parcelas:</span>
                   <div className="font-medium">{selectedInstallment.number}x</div>
                 </div>
                 
                 <div>
                   <span className="text-muted-foreground">Valor por parcela:</span>
                   <div className="font-medium">
                     {formatCurrency(selectedInstallment.amount)}
                   </div>
                 </div>
                 
                 <div>
                   <span className="text-muted-foreground">Taxa de juros:</span>
                   <div className="font-medium">
                     {selectedInstallment.interestRate}% a.m.
                   </div>
                 </div>
                 
                 <div>
                   <span className="text-muted-foreground">Valor total:</span>
                   <div className="font-medium">
                     {formatCurrency(selectedInstallment.totalAmount)}
                   </div>
                 </div>
               </div>
             </div>
           </div>
         )}
      </CardContent>
    </Card>
  );
}