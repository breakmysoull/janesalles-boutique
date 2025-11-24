import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Shield, AlertCircle, CheckCircle } from 'lucide-react';
import { usePayment } from '@/contexts/PaymentContext';
import { CreditCard as CreditCardType } from '@/types/payment';
import { 
  validateCreditCard, 
  validateExpiryDate, 
  validateCVV, 
  detectCardBrand,
  maskCreditCard 
} from '@/lib/security';
import { cn } from '@/lib/utils';

interface CreditCardFormProps {
  onCardDataChange: (cardData: CreditCardType) => void;
  onValidationChange: (isValid: boolean) => void;
  className?: string;
}

export function CreditCardForm({
  onCardDataChange,
  onValidationChange,
  className,
}: CreditCardFormProps) {
  const [cardData, setCardData] = useState<CreditCardType>({
    number: '',
    holderName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  });

  const [validation, setValidation] = useState({
    number: { isValid: false, message: '' },
    expiry: { isValid: false, message: '' },
    cvv: { isValid: false, message: '' },
    holderName: { isValid: false, message: '' }
  });

  const [cardBrand, setCardBrand] = useState<string | null>(null);
  const { setCreditCardData } = usePayment();

  // Validação em tempo real
  useEffect(() => {
    // Validar número do cartão
    const numberValidation = {
      isValid: validateCreditCard(cardData.number),
      message: validateCreditCard(cardData.number) ? '' : 'Número do cartão inválido'
    };

    // Detectar bandeira do cartão
    const brand = detectCardBrand(cardData.number);
    setCardBrand(brand);

    // Validar data de expiração
    const expiryValidation = {
      isValid: validateExpiryDate(cardData.expiryMonth, cardData.expiryYear),
      message: validateExpiryDate(cardData.expiryMonth, cardData.expiryYear) ? '' : 'Data de expiração inválida'
    };

    // Validar CVV
    const cvvValidation = {
      isValid: validateCVV(cardData.cvv, brand || 'visa'),
      message: validateCVV(cardData.cvv, brand || 'visa') ? '' : 'CVV inválido'
    };

    // Validar nome do titular
    const holderNameValidation = {
      isValid: cardData.holderName.trim().length >= 2,
      message: cardData.holderName.trim().length >= 2 ? '' : 'Nome do titular é obrigatório'
    };

    setValidation({
      number: numberValidation,
      expiry: expiryValidation,
      cvv: cvvValidation,
      holderName: holderNameValidation
    });

    // Verificar se todos os dados são válidos
    const isAllValid = numberValidation.isValid && 
                      expiryValidation.isValid && 
                      cvvValidation.isValid && 
                      holderNameValidation.isValid;

    onValidationChange(isAllValid);

    // Atualizar contexto de pagamento se válido
    if (isAllValid) {
      const updatedCardData = { ...cardData, brand: brand as any };
      setCreditCardData(updatedCardData);
      onCardDataChange(updatedCardData);
    }
  }, [cardData, onValidationChange, onCardDataChange, setCreditCardData]);

  const handleInputChange = (field: keyof CreditCardType, value: string) => {
    let formattedValue = value;

    // Formatação específica por campo
    switch (field) {
      case 'number':
        // Remove caracteres não numéricos
        formattedValue = value.replace(/\D/g, '');
        // Limita a 16 dígitos (ou 15 para Amex)
        const maxLength = detectCardBrand(formattedValue) === 'amex' ? 15 : 16;
        formattedValue = formattedValue.slice(0, maxLength);
        break;

      case 'expiryMonth':
        formattedValue = value.replace(/\D/g, '').slice(0, 2);
        if (parseInt(formattedValue) > 12) formattedValue = '12';
        break;

      case 'expiryYear':
        formattedValue = value.replace(/\D/g, '').slice(0, 4);
        break;

      case 'cvv':
        formattedValue = value.replace(/\D/g, '').slice(0, 4);
        break;

      case 'holderName':
        formattedValue = value.replace(/[^a-zA-Z\s]/g, '').slice(0, 50);
        break;
    }

    setCardData(prev => ({
      ...prev,
      [field]: formattedValue
    }));
  };

  const getCardIcon = (brand: string | null) => {
    const icons: Record<string, string> = {
      visa: '💳',
      mastercard: '💳',
      amex: '💳',
      elo: '💳',
      hipercard: '💳',
      diners: '💳'
    };
    return icons[brand || ''] || '💳';
  };

  return (
    <Card className={cn("w-full max-w-md mx-auto", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Dados do Cartão de Crédito
        </CardTitle>
        <CardDescription>
          Insira os dados do seu cartão de forma segura
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Preview do Cartão */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-4 text-white relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <div className="text-2xl">{getCardIcon(cardBrand)}</div>
            {cardBrand && (
              <Badge variant="secondary" className="text-xs">
                {cardBrand.toUpperCase()}
              </Badge>
            )}
          </div>
          <div className="font-mono text-lg tracking-wider mb-2">
            {maskCreditCard(cardData.number) || '•••• •••• •••• ••••'}
          </div>
          <div className="flex justify-between items-end">
            <div>
              <div className="text-xs opacity-75">TITULAR</div>
              <div className="font-medium">
                {cardData.holderName || 'NOME DO TITULAR'}
              </div>
            </div>
            <div>
              <div className="text-xs opacity-75">VÁLIDO ATÉ</div>
              <div className="font-mono">
                {cardData.expiryMonth && cardData.expiryYear 
                  ? `${cardData.expiryMonth}/${cardData.expiryYear.slice(-2)}`
                  : 'MM/AA'
                }
              </div>
            </div>
          </div>
        </div>

        {/* Número do Cartão */}
        <div className="space-y-2">
          <Label htmlFor="cardNumber">Número do Cartão</Label>
          <Input
            id="cardNumber"
            type="text"
            placeholder="1234 5678 9012 3456"
            value={cardData.number}
            onChange={(e) => handleInputChange('number', e.target.value)}
            className={validation.number.isValid === false && cardData.number ? 'border-red-500' : ''}
          />
          {validation.number.message && (
            <p className="text-sm text-red-500 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {validation.number.message}
            </p>
          )}
        </div>

        {/* Nome do Titular */}
        <div className="space-y-2">
          <Label htmlFor="holderName">Nome do Titular</Label>
          <Input
            id="holderName"
            type="text"
            placeholder="Nome como está no cartão"
            value={cardData.holderName}
            onChange={(e) => handleInputChange('holderName', e.target.value)}
            className={validation.holderName.isValid === false && cardData.holderName ? 'border-red-500' : ''}
          />
          {validation.holderName.message && (
            <p className="text-sm text-red-500 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {validation.holderName.message}
            </p>
          )}
        </div>

        {/* Data de Expiração e CVV */}
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="expiryMonth">Mês</Label>
            <Input
              id="expiryMonth"
              type="text"
              placeholder="MM"
              value={cardData.expiryMonth}
              onChange={(e) => handleInputChange('expiryMonth', e.target.value)}
              className={validation.expiry.isValid === false && cardData.expiryMonth ? 'border-red-500' : ''}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expiryYear">Ano</Label>
            <Input
              id="expiryYear"
              type="text"
              placeholder="AAAA"
              value={cardData.expiryYear}
              onChange={(e) => handleInputChange('expiryYear', e.target.value)}
              className={validation.expiry.isValid === false && cardData.expiryYear ? 'border-red-500' : ''}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cvv">CVV</Label>
            <Input
              id="cvv"
              type="text"
              placeholder="123"
              value={cardData.cvv}
              onChange={(e) => handleInputChange('cvv', e.target.value)}
              className={validation.cvv.isValid === false && cardData.cvv ? 'border-red-500' : ''}
            />
          </div>
        </div>

        {/* Mensagens de erro para data e CVV */}
        {validation.expiry.message && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="h-4 w-4" />
            {validation.expiry.message}
          </p>
        )}
        {validation.cvv.message && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="h-4 w-4" />
            {validation.cvv.message}
          </p>
        )}

        {/* Indicador de Segurança */}
        <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
          <Shield className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-700">
            Seus dados estão protegidos com criptografia SSL
          </span>
        </div>

        {/* Status de Validação */}
        {Object.values(validation).every(v => v.isValid) && (
          <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-sm text-green-700">
              Dados do cartão válidos
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}