import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  ArrowLeft, 
  Home,
  ShoppingBag,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { PaymentRedirectManager } from '../lib/paymentRedirect';
import { PaymentGateway } from '../types/payment';
import { useOrder } from '../contexts/OrderContext';

interface PaymentReturnData {
  status: string;
  transactionId: string;
  orderId: string;
  gateway: PaymentGateway;
  amount?: number;
  method?: string;
}

const PaymentReturn: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { updateOrderPaymentStatus } = useOrder();
  
  const [paymentData, setPaymentData] = useState<PaymentReturnData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const processReturn = async () => {
      try {
        setIsLoading(true);
        
        // Get gateway from URL params
        const gateway = searchParams.get('gateway') as PaymentGateway;
        if (!gateway) {
          throw new Error('Gateway não especificado');
        }

        // Process return with the appropriate gateway service
        const result = await PaymentRedirectManager.handleReturn(gateway, searchParams);
        
        // Update order status
        if (result.orderId && result.status) {
          await updateOrderPaymentStatus(result.orderId, result.status, result.transactionId);
        }

        setPaymentData({
          ...result,
          gateway,
          amount: parseFloat(searchParams.get('amount') || '0'),
          method: searchParams.get('method') || ''
        });

      } catch (err) {
        console.error('Erro ao processar retorno do pagamento:', err);
        setError(err instanceof Error ? err.message : 'Erro desconhecido');
      } finally {
        setIsLoading(false);
      }
    };

    processReturn();
  }, [searchParams, updateOrderPaymentStatus]);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'approved':
      case 'success':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          title: 'Pagamento Aprovado!',
          description: 'Seu pagamento foi processado com sucesso.',
          variant: 'default' as const
        };
      case 'pending':
        return {
          icon: Clock,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          title: 'Pagamento Pendente',
          description: 'Seu pagamento está sendo processado.',
          variant: 'secondary' as const
        };
      case 'declined':
      case 'failure':
      case 'cancelled':
        return {
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          title: 'Pagamento Não Aprovado',
          description: 'Houve um problema com seu pagamento.',
          variant: 'destructive' as const
        };
      default:
        return {
          icon: AlertTriangle,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          title: 'Status Desconhecido',
          description: 'Não foi possível determinar o status do pagamento.',
          variant: 'secondary' as const
        };
    }
  };

  const getGatewayName = (gateway: PaymentGateway) => {
    switch (gateway) {
      case 'pagseguro':
        return 'PagSeguro';
      case 'mercadopago':
        return 'Mercado Pago';
      case 'stripe':
        return 'Stripe';
      default:
        return gateway;
    }
  };

  const getMethodName = (method: string) => {
    switch (method) {
      case 'credit_card':
        return 'Cartão de Crédito';
      case 'debit_card':
        return 'Cartão de Débito';
      case 'pix':
        return 'PIX';
      case 'boleto':
        return 'Boleto';
      default:
        return method;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <h2 className="text-lg font-semibold mb-2">Processando Retorno</h2>
            <p className="text-sm text-muted-foreground text-center">
              Aguarde enquanto verificamos o status do seu pagamento...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle className="text-red-600">Erro no Processamento</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">{error}</p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/')} className="w-full">
                <Home className="w-4 h-4 mr-2" />
                Voltar ao Início
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/carrinho')}
                className="w-full"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Voltar ao Carrinho
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!paymentData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="text-center p-8">
            <AlertTriangle className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">Dados Não Encontrados</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Não foi possível recuperar os dados do pagamento.
            </p>
            <Button onClick={() => navigate('/')} className="w-full">
              <Home className="w-4 h-4 mr-2" />
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusInfo = getStatusInfo(paymentData.status);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Status Card */}
        <Card className={`mb-6 ${statusInfo.bgColor} ${statusInfo.borderColor} border-2`}>
          <CardHeader className="text-center">
            <div className={`mx-auto w-16 h-16 ${statusInfo.bgColor} rounded-full flex items-center justify-center mb-4`}>
              <StatusIcon className={`h-8 w-8 ${statusInfo.color}`} />
            </div>
            <CardTitle className={`text-xl ${statusInfo.color}`}>
              {statusInfo.title}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {statusInfo.description}
            </p>
          </CardHeader>
        </Card>

        {/* Payment Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Detalhes do Pagamento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Número do Pedido
                </label>
                <p className="font-mono text-sm">{paymentData.orderId}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  ID da Transação
                </label>
                <p className="font-mono text-sm">{paymentData.transactionId}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Gateway de Pagamento
                </label>
                <p className="text-sm">{getGatewayName(paymentData.gateway)}</p>
              </div>
              
              {paymentData.method && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Método de Pagamento
                  </label>
                  <p className="text-sm">{getMethodName(paymentData.method)}</p>
                </div>
              )}
              
              {paymentData.amount && paymentData.amount > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Valor
                  </label>
                  <p className="text-sm font-semibold">
                    R$ {paymentData.amount.toFixed(2).replace('.', ',')}
                  </p>
                </div>
              )}
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Status
                </label>
                <Badge variant={statusInfo.variant} className="mt-1">
                  {statusInfo.title}
                </Badge>
              </div>
            </div>

            <Separator />

            {/* Status-specific messages */}
            {paymentData.status === 'approved' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-medium text-green-800 mb-2">
                  ✅ Pagamento Confirmado
                </h4>
                <p className="text-sm text-green-700">
                  Seu pedido foi confirmado e será processado em breve. 
                  Você receberá um e-mail com os detalhes do pedido e informações de entrega.
                </p>
              </div>
            )}

            {paymentData.status === 'pending' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-800 mb-2">
                  ⏳ Aguardando Confirmação
                </h4>
                <p className="text-sm text-yellow-700">
                  Seu pagamento está sendo processado. Isso pode levar alguns minutos. 
                  Você será notificado assim que o pagamento for confirmado.
                </p>
              </div>
            )}

            {(paymentData.status === 'declined' || paymentData.status === 'failure') && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-medium text-red-800 mb-2">
                  ❌ Pagamento Não Aprovado
                </h4>
                <p className="text-sm text-red-700">
                  Houve um problema com seu pagamento. Verifique os dados do cartão ou 
                  tente outro método de pagamento.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          {paymentData.status === 'approved' ? (
            <>
              <Button 
                onClick={() => navigate(`/order-tracking?orderNumber=${paymentData.orderId}`)}
                className="flex-1"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Acompanhar Pedido
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/')}
                className="flex-1"
              >
                <Home className="w-4 h-4 mr-2" />
                Continuar Comprando
              </Button>
            </>
          ) : (
            <>
              <Button 
                onClick={() => navigate('/carrinho')}
                className="flex-1"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Tentar Novamente
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/')}
                className="flex-1"
              >
                <Home className="w-4 h-4 mr-2" />
                Voltar ao Início
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentReturn;