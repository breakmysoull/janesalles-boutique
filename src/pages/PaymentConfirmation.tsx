import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  CheckCircle, 
  ArrowLeft, 
  Download, 
  Share2, 
  Mail,
  MessageSquare,
  Home,
  ShoppingBag
} from 'lucide-react';
import PaymentStatusTracker, { PaymentTransaction, PaymentStatus, PaymentMethod } from '@/components/payment/PaymentStatusTracker';
import { usePayment } from '@/contexts/PaymentContext';
import { useOrder } from '@/contexts/OrderContext';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

interface OrderDetails {
  id: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  customerInfo: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

const PaymentConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { selectedMethod, currentTransaction } = usePayment();
  const { getOrder } = useOrder();
  
  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadOrderData = async () => {
      const orderId = searchParams.get('orderId');
      const orderNumber = searchParams.get('orderNumber');
      
      if (!orderId && !orderNumber) {
        navigate('/checkout');
        return;
      }

      try {
        const order = orderId ? await getOrder(orderId) : null;
        
        if (order) {
          const mockTransaction: PaymentTransaction = {
            id: order.payment.transactionId,
            method: order.payment.method.toLowerCase().replace(' ', '_') as PaymentMethod,
            amount: order.totalAmount,
            status: 'confirmed' as PaymentStatus,
            createdAt: order.createdAt,
            updatedAt: order.updatedAt,
            confirmationCode: `CONF-${order.orderNumber}`,
            metadata: {
              orderId: order.id,
              installments: order.payment.installments || 1
            }
          };

          const orderDetailsData: OrderDetails = {
            id: order.id,
            items: order.items.map(item => ({
              id: item.id,
              name: item.name,
              quantity: item.quantity,
              price: item.price,
              image: item.image
            })),
            subtotal: order.subtotal,
            shipping: order.shippingCost,
            discount: order.discount,
            total: order.totalAmount,
            customerInfo: {
              name: order.customerName,
              email: order.customerEmail,
              phone: order.customerPhone || ''
            },
            shippingAddress: {
              street: order.shippingAddress.street,
              number: order.shippingAddress.number,
              complement: order.shippingAddress.complement || '',
              neighborhood: order.shippingAddress.neighborhood,
              city: order.shippingAddress.city,
              state: order.shippingAddress.state,
              zipCode: order.shippingAddress.zipCode
            }
          };

          setTransaction(mockTransaction);
          setOrderDetails(orderDetailsData);
        } else {
          const mockTransaction: PaymentTransaction = {
            id: `TXN-${Date.now()}`,
            method: (selectedMethod as PaymentMethod) || 'credit_card',
            amount: currentTransaction?.amount || 299.90,
            status: 'confirmed' as PaymentStatus,
            createdAt: new Date(Date.now() - 5 * 60 * 1000),
            updatedAt: new Date(),
            confirmationCode: `CONF-${orderNumber || 'UNKNOWN'}`,
            metadata: {
              orderId: orderId || 'unknown',
              installments: currentTransaction?.installments || 1
            }
          };

          const mockOrder: OrderDetails = {
            id: orderId || 'unknown',
            items: [
              {
                id: '1',
                name: 'Produto do Pedido',
                quantity: 1,
                price: currentTransaction?.amount || 299.90,
                image: '/api/placeholder/100/100'
              }
            ],
            subtotal: currentTransaction?.amount || 299.90,
            shipping: 0,
            discount: 0,
            total: currentTransaction?.amount || 299.90,
            customerInfo: {
              name: 'Cliente',
              email: 'cliente@email.com',
              phone: '(11) 99999-9999'
            },
            shippingAddress: {
              street: 'Endereço não disponível',
              number: '',
              complement: '',
              neighborhood: '',
              city: '',
              state: '',
              zipCode: ''
            }
          };

          setTransaction(mockTransaction);
          setOrderDetails(mockOrder);
        }
      } catch (error) {
        console.error('Error loading order data:', error);
        navigate('/checkout');
      } finally {
        setIsLoading(false);
      }
    };

    loadOrderData();
  }, [searchParams, navigate, getOrder, selectedMethod, currentTransaction]);

  const handleRetryPayment = () => {
    navigate('/checkout');
  };

  const handleDownloadReceipt = () => {
    const element = document.createElement('a');
    const file = new Blob(['Comprovante de Pagamento\n\nTransação: ' + transaction?.id], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `comprovante-${transaction?.id}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleShareReceipt = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Comprovante de Pagamento',
          text: `Pagamento confirmado! Transação: ${transaction?.id}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Erro ao compartilhar:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copiado para a área de transferência!');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const getPaymentMethodLabel = (method: PaymentMethod) => {
    const labels = {
      credit_card: 'Cartão de Crédito',
      debit_card: 'Cartão de Débito',
      pix: 'PIX',
      bank_slip: 'Boleto Bancário'
    };
    return labels[method] || method;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Carregando informações do pagamento...</p>
        </div>
      </div>
    );
  }

  if (!transaction || !orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center p-6">
            <p className="text-gray-600 mb-4">Não foi possível carregar as informações do pagamento.</p>
            <Button onClick={() => navigate('/checkout')}>Voltar ao Checkout</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar à Loja
          </Button>
          
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Pagamento Confirmado!
            </h1>
            <p className="text-gray-600">
              Seu pedido foi processado com sucesso
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <PaymentStatusTracker 
              transaction={transaction}
              onRetry={handleRetryPayment}
              className="mb-6"
            />

            <Card>
              <CardHeader>
                <CardTitle>Ações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={handleDownloadReceipt}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar Comprovante
                </Button>
                
                <Button 
                  onClick={handleShareReceipt}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Compartilhar
                </Button>
                
                <Button 
                  onClick={() => navigate('/')}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Voltar à Loja
                </Button>
                
                <Button 
                  onClick={() => navigate('/meus-pedidos')}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  Meus Pedidos
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Resumo do Pedido</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Pedido #{orderDetails.id}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {orderDetails.items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex-shrink-0"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Qtd: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-medium">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatCurrency(orderDetails.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frete</span>
                    <span>{formatCurrency(orderDetails.shipping)}</span>
                  </div>
                  {orderDetails.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Desconto</span>
                      <span>-{formatCurrency(orderDetails.discount)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{formatCurrency(orderDetails.total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Informações de Pagamento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Método de Pagamento</span>
                  <span>{getPaymentMethodLabel(transaction.method)}</span>
                </div>
                
                {transaction.metadata?.installments && transaction.metadata.installments > 1 && (
                  <div className="flex justify-between">
                    <span>Parcelamento</span>
                    <span>{transaction.metadata.installments}x de {formatCurrency(transaction.amount / transaction.metadata.installments)}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span>Código de Confirmação</span>
                  <Badge variant="outline">{transaction.confirmationCode}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Informações de Entrega</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-medium">{orderDetails.customerInfo.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {orderDetails.customerInfo.email}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {orderDetails.customerInfo.phone}
                  </p>
                </div>
                
                <Separator />
                
                <div>
                  <p className="text-sm">
                    {orderDetails.shippingAddress.street}, {orderDetails.shippingAddress.number}
                    {orderDetails.shippingAddress.complement && `, ${orderDetails.shippingAddress.complement}`}
                  </p>
                  <p className="text-sm">
                    {orderDetails.shippingAddress.neighborhood}
                  </p>
                  <p className="text-sm">
                    {orderDetails.shippingAddress.city} - {orderDetails.shippingAddress.state}
                  </p>
                  <p className="text-sm">
                    CEP: {orderDetails.shippingAddress.zipCode}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Próximos Passos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <Mail className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <h3 className="font-medium mb-1">Confirmação por E-mail</h3>
                <p className="text-sm text-muted-foreground">
                  Você receberá um e-mail com os detalhes do pedido
                </p>
              </div>
              
              <div className="text-center p-4">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-medium mb-1">Atualizações por SMS</h3>
                <p className="text-sm text-muted-foreground">
                  Receba atualizações sobre o status da entrega
                </p>
              </div>
              
              <div className="text-center p-4">
                <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <h3 className="font-medium mb-1">Acompanhe seu Pedido</h3>
                <p className="text-sm text-muted-foreground">
                  Acesse "Meus Pedidos" para acompanhar a entrega
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PaymentConfirmation;