import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  QrCode, 
  Copy, 
  CheckCircle, 
  Clock, 
  Smartphone,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface PixPaymentProps {
  amount: number;
  orderId: string;
  onPaymentConfirmed: () => void;
  onPaymentExpired: () => void;
  className?: string;
}

interface PixData {
  qrCode: string;
  qrCodeImage: string;
  expiresAt: Date;
  pixKey: string;
}

export function PixPayment({
  amount,
  orderId,
  onPaymentConfirmed,
  onPaymentExpired,
  className,
}: PixPaymentProps) {
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [status, setStatus] = useState<'generating' | 'waiting' | 'confirmed' | 'expired'>('generating');
  const [isChecking, setIsChecking] = useState(false);

  // Generate PIX data (simulation)
  const generatePixData = async (): Promise<PixData> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    
    // Generate a realistic PIX code (EMV format simulation)
    const pixCode = `00020126580014br.gov.bcb.pix0136${orderId}520400005303986540${amount.toFixed(2)}5802BR5925PLUSGOSPEL BOUTIQUE LTDA6009SAO PAULO62070503***6304`;
    
    // Generate QR Code SVG (simplified representation)
    const qrCodeSvg = generateQRCodeSVG(pixCode);
    
    return {
      qrCode: pixCode,
      qrCodeImage: qrCodeSvg,
      expiresAt,
      pixKey: 'pix@plusgospel.com.br'
    };
  };

  // Generate a simple QR Code SVG representation
  const generateQRCodeSVG = (data: string): string => {
    // This is a simplified QR code representation
    // In a real implementation, you would use a proper QR code library
    const size = 200;
    const modules = 25;
    const moduleSize = size / modules;
    
    let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<rect width="${size}" height="${size}" fill="white"/>`;
    
    // Generate a pattern based on the data hash
    const hash = data.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    for (let i = 0; i < modules; i++) {
      for (let j = 0; j < modules; j++) {
        const shouldFill = ((hash + i * j) % 3) === 0;
        if (shouldFill) {
          svg += `<rect x="${i * moduleSize}" y="${j * moduleSize}" width="${moduleSize}" height="${moduleSize}" fill="black"/>`;
        }
      }
    }
    
    svg += '</svg>';
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  };

  // Initialize PIX payment
  useEffect(() => {
    const initializePayment = async () => {
      try {
        const data = await generatePixData();
        setPixData(data);
        setStatus('waiting');
        
        // Start countdown
        const expirationTime = data.expiresAt.getTime();
        const updateTimer = () => {
          const now = Date.now();
          const remaining = Math.max(0, expirationTime - now);
          setTimeLeft(remaining);
          
          if (remaining === 0) {
            setStatus('expired');
            onPaymentExpired();
          }
        };
        
        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        
        return () => clearInterval(interval);
      } catch (error) {
        console.error('Error generating PIX:', error);
      }
    };

    initializePayment();
  }, [orderId, onPaymentExpired]);

  // Check payment status (simulation)
  const checkPaymentStatus = async () => {
    setIsChecking(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate random confirmation (30% chance)
    const isConfirmed = Math.random() < 0.3;
    
    if (isConfirmed) {
      setStatus('confirmed');
      onPaymentConfirmed();
    }
    
    setIsChecking(false);
  };

  // Copy PIX code to clipboard
  const copyPixCode = async () => {
    if (!pixData) return;
    
    try {
      await navigator.clipboard.writeText(pixData.qrCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };

  // Format time remaining
  const formatTimeLeft = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (status === 'generating') {
    return (
      <Card className={className}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-primary mb-4" />
          <h3 className="text-lg font-semibold mb-2">Gerando código PIX</h3>
          <p className="text-muted-foreground text-center">
            Aguarde enquanto preparamos seu pagamento...
          </p>
        </CardContent>
      </Card>
    );
  }

  if (status === 'expired') {
    return (
      <Card className={className}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">PIX Expirado</h3>
          <p className="text-muted-foreground text-center mb-4">
            O código PIX expirou. Gere um novo código para continuar.
          </p>
          <Button onClick={() => window.location.reload()}>
            Gerar Novo PIX
          </Button>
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
            Seu pagamento via PIX foi processado com sucesso.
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
            <QrCode className="h-5 w-5" />
            <span>Pagamento via PIX</span>
          </div>
          <Badge variant="secondary" className="flex items-center space-x-1">
            <Clock className="h-3 w-3" />
            <span>{formatTimeLeft(timeLeft)}</span>
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Payment Info */}
        <div className="bg-muted/50 p-4 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Valor a pagar:</span>
            <span className="text-lg font-bold text-primary">
              R$ {amount.toFixed(2).replace('.', ',')}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Pedido:</span>
            <span className="text-sm font-mono">#{orderId}</span>
          </div>
        </div>

        {/* QR Code */}
        {pixData && (
          <div className="flex flex-col items-center space-y-4">
            <div className="bg-white p-4 rounded-lg border-2 border-dashed border-muted">
              <img 
                src={pixData.qrCodeImage} 
                alt="QR Code PIX" 
                className="w-48 h-48"
              />
            </div>
            
            <div className="text-center">
              <p className="text-sm font-medium mb-1">
                Escaneie o QR Code com seu app bancário
              </p>
              <p className="text-xs text-muted-foreground">
                Ou copie e cole o código PIX abaixo
              </p>
            </div>
          </div>
        )}

        {/* PIX Code */}
        {pixData && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">Código PIX (Copia e Cola)</Label>
            <div className="flex space-x-2">
              <div className="flex-1 p-3 bg-muted rounded-lg">
                <code className="text-xs break-all font-mono">
                  {pixData.qrCode}
                </code>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={copyPixCode}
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
                ✓ Código copiado para a área de transferência
              </p>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center space-x-2">
            <Smartphone className="h-4 w-4" />
            <span>Como pagar com PIX:</span>
          </h4>
          
          <ol className="text-sm space-y-2 text-muted-foreground">
            <li className="flex items-start space-x-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
              <span>Abra o app do seu banco ou carteira digital</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
              <span>Escolha a opção PIX e escaneie o QR Code ou cole o código</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
              <span>Confirme o pagamento no seu app</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">4</span>
              <span>Aguarde a confirmação automática (geralmente instantânea)</span>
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

        {/* Security Info */}
        <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
          <div className="flex items-center space-x-2 text-green-800 text-sm">
            <CheckCircle className="h-4 w-4" />
            <span className="font-medium">PIX é seguro e instantâneo</span>
          </div>
          <p className="text-xs text-green-700 mt-1">
            Pagamento processado pelo Banco Central do Brasil
          </p>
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