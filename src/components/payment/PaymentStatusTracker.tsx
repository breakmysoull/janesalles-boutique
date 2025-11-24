import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  XCircle, 
  CreditCard,
  QrCode,
  FileText,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type PaymentStatus = 
  | 'pending' 
  | 'processing' 
  | 'waiting_confirmation' 
  | 'confirmed' 
  | 'failed' 
  | 'cancelled' 
  | 'expired';

export type PaymentMethod = 'credit_card' | 'pix' | 'boleto';

export interface PaymentTransaction {
  id: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
  confirmationCode?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

interface PaymentStatusTrackerProps {
  transaction: PaymentTransaction;
  onRetry?: () => void;
  onCancel?: () => void;
  className?: string;
}

const PaymentStatusTracker: React.FC<PaymentStatusTrackerProps> = ({
  transaction,
  onRetry,
  onCancel,
  className
}) => {
  const [progress, setProgress] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  // Simular progresso para status de processamento
  useEffect(() => {
    if (transaction.status === 'processing') {
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + Math.random() * 10;
          return newProgress > 90 ? 90 : newProgress;
        });
      }, 500);

      return () => clearInterval(interval);
    } else if (transaction.status === 'confirmed') {
      setProgress(100);
    }
  }, [transaction.status]);

  // Calcular tempo restante para expiração
  useEffect(() => {
    if (transaction.expiresAt && ['pending', 'waiting_confirmation'].includes(transaction.status)) {
      const interval = setInterval(() => {
        const now = new Date();
        const timeLeft = transaction.expiresAt!.getTime() - now.getTime();
        
        if (timeLeft <= 0) {
          setTimeRemaining('Expirado');
          return;
        }

        const minutes = Math.floor(timeLeft / (1000 * 60));
        const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
        setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [transaction.expiresAt, transaction.status]);

  const getStatusConfig = (status: PaymentStatus) => {
    const configs = {
      pending: {
        icon: Clock,
        color: 'bg-yellow-500',
        textColor: 'text-yellow-700',
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200',
        label: 'Aguardando Pagamento',
        description: 'Aguardando confirmação do pagamento'
      },
      processing: {
        icon: Loader2,
        color: 'bg-blue-500',
        textColor: 'text-blue-700',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        label: 'Processando',
        description: 'Processando seu pagamento...'
      },
      waiting_confirmation: {
        icon: Clock,
        color: 'bg-orange-500',
        textColor: 'text-orange-700',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        label: 'Aguardando Confirmação',
        description: 'Aguardando confirmação da instituição financeira'
      },
      confirmed: {
        icon: CheckCircle,
        color: 'bg-green-500',
        textColor: 'text-green-700',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        label: 'Pagamento Confirmado',
        description: 'Seu pagamento foi processado com sucesso'
      },
      failed: {
        icon: XCircle,
        color: 'bg-red-500',
        textColor: 'text-red-700',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        label: 'Pagamento Falhou',
        description: 'Não foi possível processar seu pagamento'
      },
      cancelled: {
        icon: XCircle,
        color: 'bg-gray-500',
        textColor: 'text-gray-700',
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200',
        label: 'Pagamento Cancelado',
        description: 'O pagamento foi cancelado'
      },
      expired: {
        icon: AlertCircle,
        color: 'bg-red-500',
        textColor: 'text-red-700',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        label: 'Pagamento Expirado',
        description: 'O tempo limite para pagamento foi excedido'
      }
    };

    return configs[status];
  };

  const getMethodIcon = (method: PaymentMethod) => {
    const icons = {
      credit_card: CreditCard,
      pix: QrCode,
      boleto: FileText
    };
    return icons[method];
  };

  const getMethodLabel = (method: PaymentMethod) => {
    const labels = {
      credit_card: 'Cartão de Crédito',
      pix: 'PIX',
      boleto: 'Boleto Bancário'
    };
    return labels[method];
  };

  const statusConfig = getStatusConfig(transaction.status);
  const StatusIcon = statusConfig.icon;
  const MethodIcon = getMethodIcon(transaction.method);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const formatDateTime = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <Card className={cn('w-full max-w-md', className)}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between">
          <span className="text-lg">Status do Pagamento</span>
          <Badge variant="outline" className={cn('px-3 py-1', statusConfig.textColor, statusConfig.bgColor)}>
            <StatusIcon className={cn('w-4 h-4 mr-2', transaction.status === 'processing' && 'animate-spin')} />
            {statusConfig.label}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Informações da Transação */}
        <div className={cn('p-4 rounded-lg border', statusConfig.bgColor, statusConfig.borderColor)}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <MethodIcon className="w-5 h-5" />
              <span className="font-medium">{getMethodLabel(transaction.method)}</span>
            </div>
            <span className="text-lg font-bold">{formatCurrency(transaction.amount)}</span>
          </div>
          
          <div className="text-sm text-muted-foreground space-y-1">
            <div>ID: {transaction.id}</div>
            <div>Criado em: {formatDateTime(transaction.createdAt)}</div>
            {transaction.confirmationCode && (
              <div>Código: {transaction.confirmationCode}</div>
            )}
          </div>
        </div>

        {/* Barra de Progresso */}
        {transaction.status === 'processing' && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Processando...</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {/* Tempo Restante */}
        {timeRemaining && ['pending', 'waiting_confirmation'].includes(transaction.status) && (
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm font-medium">Tempo restante:</span>
            <span className={cn(
              'text-lg font-mono font-bold',
              timeRemaining === 'Expirado' ? 'text-red-500' : 'text-blue-600'
            )}>
              {timeRemaining}
            </span>
          </div>
        )}

        {/* Descrição do Status */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {statusConfig.description}
          </p>
          {transaction.errorMessage && (
            <p className="text-sm text-red-600 mt-2">
              {transaction.errorMessage}
            </p>
          )}
        </div>

        {/* Ações */}
        <div className="flex space-x-2">
          {['failed', 'expired', 'cancelled'].includes(transaction.status) && onRetry && (
            <Button 
              onClick={onRetry} 
              className="flex-1"
              variant="default"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Tentar Novamente
            </Button>
          )}
          
          {['pending', 'waiting_confirmation'].includes(transaction.status) && onCancel && (
            <Button 
              onClick={onCancel} 
              variant="outline" 
              className="flex-1"
            >
              Cancelar Pagamento
            </Button>
          )}
          
          {transaction.status === 'confirmed' && (
            <Button className="flex-1" variant="default">
              <CheckCircle className="w-4 h-4 mr-2" />
              Continuar
            </Button>
          )}
        </div>

        {/* Timeline de Status */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Histórico</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Pagamento iniciado - {formatDateTime(transaction.createdAt)}</span>
            </div>
            
            {transaction.status !== 'pending' && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span>Em processamento - {formatDateTime(transaction.updatedAt)}</span>
              </div>
            )}
            
            {['confirmed', 'failed', 'cancelled', 'expired'].includes(transaction.status) && (
              <div className="flex items-center space-x-2">
                <div className={cn(
                  'w-2 h-2 rounded-full',
                  transaction.status === 'confirmed' ? 'bg-green-500' : 'bg-red-500'
                )}></div>
                <span>
                  {statusConfig.label} - {formatDateTime(transaction.updatedAt)}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentStatusTracker;