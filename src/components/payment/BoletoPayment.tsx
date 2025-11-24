import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  FileText, 
  Download, 
  Copy, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  RefreshCw,
  Calendar,
  Printer
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface BoletoPaymentProps {
  amount: number;
  orderId: string;
  customerData: {
    name: string;
    email: string;
    document: string;
    address: {
      street: string;
      number: string;
      city: string;
      state: string;
      zipCode: string;
    };
  };
  onPaymentConfirmed: () => void;
  className?: string;
}

interface BoletoData {
  boletoUrl: string;
  barCode: string;
  digitableLine: string;
  dueDate: Date;
  boletoNumber: string;
}

export function BoletoPayment({
  amount,
  orderId,
  customerData,
  onPaymentConfirmed,
  className,
}: BoletoPaymentProps) {
  const [boletoData, setBoletoData] = useState<BoletoData | null>(null);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<'generating' | 'ready' | 'confirmed'>('generating');
  const [isChecking, setIsChecking] = useState(false);

  // Generate boleto data (simulation)
  const generateBoletoData = async (): Promise<BoletoData> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 3); // 3 days from now
    
    // Generate realistic boleto number and codes
    const boletoNumber = `${Date.now().toString().slice(-8)}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    
    // Generate a realistic digitable line (47 digits)
    const bankCode = '033'; // Santander example
    const currencyCode = '9';
    const dueFactorCode = Math.floor((dueDate.getTime() - new Date('1997-10-07').getTime()) / (1000 * 60 * 60 * 24)).toString();
    const amountCode = Math.floor(amount * 100).toString().padStart(10, '0');
    const beneficiaryCode = '9999999999999999999999999';
    
    const digitableLine = `${bankCode}${currencyCode}${beneficiaryCode.slice(0, 5)} ${beneficiaryCode.slice(5, 10)} ${beneficiaryCode.slice(10, 15)} ${beneficiaryCode.slice(15, 20)} ${beneficiaryCode.slice(20, 25)} ${dueFactorCode} ${amountCode}`;
    
    // Generate bar code (44 digits)
    const barCode = `${bankCode}${currencyCode}${dueFactorCode}${amountCode}${beneficiaryCode}`;
    
    // Generate boleto PDF URL (simulation)
    const boletoUrl = `data:application/pdf;base64,${btoa('Simulated PDF content for boleto ' + boletoNumber)}`;
    
    return {
      boletoUrl,
      barCode,
      digitableLine,
      dueDate,
      boletoNumber
    };
  };

  // Initialize boleto generation
  useEffect(() => {
    const initializeBoleto = async () => {
      try {
        const data = await generateBoletoData();
        setBoletoData(data);
        setStatus('ready');
      } catch (error) {
        console.error('Error generating boleto:', error);
      }
    };

    initializeBoleto();
  }, [orderId, amount]);

  // Check payment status (simulation)
  const checkPaymentStatus = async () => {
    setIsChecking(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate random confirmation (20% chance)
    const isConfirmed = Math.random() < 0.2;
    
    if (isConfirmed) {
      setStatus('confirmed');
      onPaymentConfirmed();
    }
    
    setIsChecking(false);
  };

  // Copy digitable line to clipboard
  const copyDigitableLine = async () => {
    if (!boletoData) return;
    
    try {
      await navigator.clipboard.writeText(boletoData.digitableLine.replace(/\s/g, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };

  // Download boleto PDF
  const downloadBoleto = () => {
    if (!boletoData) return;
    
    // In a real implementation, this would download the actual PDF
    const link = document.createElement('a');
    link.href = boletoData.boletoUrl;
    link.download = `boleto-${boletoData.boletoNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print boleto
  const printBoleto = () => {
    if (!boletoData) return;
    
    // In a real implementation, this would open the PDF in a new window for printing
    window.open(boletoData.boletoUrl, '_blank');
  };

  // Format date
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Calculate days until due date
  const getDaysUntilDue = (dueDate: Date): number => {
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (status === 'generating') {
    return (
      <Card className={className}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-primary mb-4" />
          <h3 className="text-lg font-semibold mb-2">Gerando boleto</h3>
          <p className="text-muted-foreground text-center">
            Aguarde enquanto preparamos seu boleto bancário...
          </p>
        </CardContent>
      </Card>
    );
  }

  if (status === 'confirmed') {
    return (
      <Card className={className}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Pagamento Confirmado!</h3>
          <p className="text-muted-foreground text-center">
            Seu pagamento via boleto foi processado com sucesso.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Boleto Bancário</span>
          </div>
          {boletoData && (
            <Badge 
              variant={getDaysUntilDue(boletoData.dueDate) <= 1 ? "destructive" : "secondary"}
              className="flex items-center space-x-1"
            >
              <Calendar className="h-3 w-3" />
              <span>Vence em {getDaysUntilDue(boletoData.dueDate)} dias</span>
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Payment Info */}
        <div className="bg-muted/50 p-4 rounded-lg">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-muted-foreground">Valor:</span>
              <div className="text-lg font-bold text-primary">
                R$ {amount.toFixed(2).replace('.', ',')}
              </div>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Vencimento:</span>
              <div className="text-lg font-semibold">
                {boletoData && formatDate(boletoData.dueDate)}
              </div>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Pedido:</span>
              <div className="text-sm font-mono">#{orderId}</div>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Boleto:</span>
              <div className="text-sm font-mono">
                {boletoData?.boletoNumber}
              </div>
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="space-y-2">
          <h4 className="font-medium">Dados do Pagador</h4>
          <div className="bg-muted/30 p-3 rounded-lg text-sm">
            <div className="font-medium">{customerData.name}</div>
            <div className="text-muted-foreground">CPF: {customerData.document}</div>
            <div className="text-muted-foreground">{customerData.email}</div>
            <div className="text-muted-foreground">
              {customerData.address.street}, {customerData.address.number} - {customerData.address.city}/{customerData.address.state}
            </div>
          </div>
        </div>

        {/* Digitable Line */}
        {boletoData && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">Linha Digitável</Label>
            <div className="flex space-x-2">
              <div className="flex-1 p-3 bg-muted rounded-lg">
                <code className="text-sm font-mono break-all">
                  {boletoData.digitableLine}
                </code>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={copyDigitableLine}
                className="shrink-0"
              >
                {copied ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            {copied && (
              <p className="text-xs text-green-600">
                ✓ Linha digitável copiada para a área de transferência
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button onClick={downloadBoleto} className="flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Baixar PDF</span>
          </Button>
          
          <Button onClick={printBoleto} variant="outline" className="flex items-center space-x-2">
            <Printer className="h-4 w-4" />
            <span>Imprimir</span>
          </Button>
        </div>

        {/* Instructions */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Como pagar o boleto:</span>
          </h4>
          
          <ol className="text-sm space-y-2 text-muted-foreground">
            <li className="flex items-start space-x-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
              <span>Baixe ou imprima o boleto usando os botões acima</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
              <span>Pague em qualquer banco, lotérica, ou pelo internet banking</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
              <span>Use a linha digitável para pagamento online ou no caixa eletrônico</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">4</span>
              <span>O pagamento será confirmado em até 2 dias úteis</span>
            </li>
          </ol>
        </div>

        {/* Check Payment Button */}
        <Button 
          onClick={checkPaymentStatus}
          disabled={isChecking}
          className="w-full"
          variant="outline"
        >
          {isChecking ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Verificando pagamento...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4 mr-2" />
              Verificar pagamento
            </>
          )}
        </Button>

        {/* Important Notes */}
        <div className="space-y-3">
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
            <div className="flex items-center space-x-2 text-yellow-800 text-sm">
              <Clock className="h-4 w-4" />
              <span className="font-medium">Atenção aos prazos</span>
            </div>
            <ul className="text-xs text-yellow-700 mt-2 space-y-1">
              <li>• Pagamento deve ser feito até a data de vencimento</li>
              <li>• Após o vencimento, o boleto perde a validade</li>
              <li>• Confirmação em até 2 dias úteis após o pagamento</li>
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
            <div className="flex items-center space-x-2 text-blue-800 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span className="font-medium">Dicas importantes</span>
            </div>
            <ul className="text-xs text-blue-700 mt-2 space-y-1">
              <li>• Guarde o comprovante de pagamento</li>
              <li>• Verifique se todos os dados estão corretos</li>
              <li>• Em caso de dúvidas, entre em contato conosco</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Label component (if not available in ui)
const Label: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <label className={cn("text-sm font-medium leading-none", className)}>
    {children}
  </label>
);