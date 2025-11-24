import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Search,
  Package,
  Truck,
  MapPin,
  Calendar,
  Mail,
  Phone,
  CreditCard,
  AlertCircle,
  CheckCircle,
  Clock,
  RotateCcw,
  Eye
} from 'lucide-react';
import { Order } from '@/types/order';
import { useOrder } from '@/contexts/OrderContext';
import { OrderStatusBadge } from '@/components/order/OrderStatusBadge';
import { OrderTrackingTimeline } from '@/components/order/OrderTrackingTimeline';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface OrderTrackingProps {
  className?: string;
}

export const OrderTracking: React.FC<OrderTrackingProps> = ({
  className,
}) => {
  const { searchOrders, isLoading } = useOrder();
  const [searchData, setSearchData] = useState({
    orderNumber: '',
    email: '',
  });
  const [foundOrder, setFoundOrder] = useState<Order | null>(null);
  const [searchPerformed, setSearchPerformed] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchData.orderNumber.trim() || !searchData.email.trim()) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha o número do pedido e o email.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const orders = await searchOrders({ 
        search: searchData.orderNumber.trim(),
        customerEmail: searchData.email.toLowerCase()
      });
      
      const order = orders.find(o => 
        o.orderNumber === searchData.orderNumber.trim() && 
        o.customerEmail.toLowerCase() === searchData.email.toLowerCase()
      );
      
      if (order) {
        setFoundOrder(order);
      } else {
        setFoundOrder(null);
        toast({
          title: 'Pedido não encontrado',
          description: 'Verifique se o número do pedido e email estão corretos.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      setFoundOrder(null);
      toast({
        title: 'Erro na busca',
        description: 'Não foi possível buscar o pedido. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setSearchPerformed(true);
    }
  };

  const getEstimatedDelivery = (order: Order) => {
    if (order.status === 'delivered' && order.deliveredAt) {
      return `Entregue em ${formatDate(order.deliveredAt)}`;
    }
    
    if (order.shipping?.tracking?.estimatedDelivery) {
      return `Previsão: ${formatDate(order.shipping.tracking.estimatedDelivery)}`;
    }
    
    // Default estimation based on order date
    const estimatedDate = new Date(order.createdAt);
    estimatedDate.setDate(estimatedDate.getDate() + 7); // 7 days default
    return `Previsão: ${formatDate(estimatedDate)}`;
  };

  return (
    <div className={cn('min-h-screen bg-gray-50 py-8', className)}>
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center justify-center gap-3">
            <Package className="w-8 h-8" />
            Rastreamento de Pedido
          </h1>
          <p className="text-gray-600">
            Digite o número do seu pedido e email para acompanhar o status
          </p>
        </div>

        {/* Search Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Buscar Pedido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="orderNumber">Número do Pedido *</Label>
                  <Input
                    id="orderNumber"
                    placeholder="Ex: ORD-2024-001"
                    value={searchData.orderNumber}
                    onChange={(e) => setSearchData(prev => ({ 
                      ...prev, 
                      orderNumber: e.target.value 
                    }))}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email do Pedido *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={searchData.email}
                    onChange={(e) => setSearchData(prev => ({ 
                      ...prev, 
                      email: e.target.value 
                    }))}
                    required
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full md:w-auto"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Buscar Pedido
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Order Not Found */}
        {searchPerformed && !foundOrder && (
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
              <h3 className="text-lg font-semibold mb-2">
                Pedido não encontrado
              </h3>
              <p className="text-gray-600 mb-4">
                Não foi possível encontrar um pedido com essas informações.
                Verifique se o número do pedido e email estão corretos.
              </p>
              <div className="text-sm text-gray-500 space-y-1">
                <p>• O número do pedido deve estar no formato: ORD-YYYY-XXX</p>
                <p>• Use o mesmo email utilizado na compra</p>
                <p>• Pedidos podem levar alguns minutos para aparecer no sistema</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Details */}
        {foundOrder && (
          <div className="space-y-6">
            {/* Order Header */}
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      Pedido #{foundOrder.orderNumber}
                      <OrderStatusBadge status={foundOrder.status} />
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      Realizado em {formatDate(foundOrder.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">
                      {formatCurrency(foundOrder.totalAmount)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {getEstimatedDelivery(foundOrder)}
                    </p>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Tracking Timeline */}
            {foundOrder.shipping.tracking && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    Rastreamento
                  </CardTitle>
                  {foundOrder.shipping.tracking.code && (
                    <p className="text-sm text-gray-600">
                      Código: {foundOrder.shipping.tracking.code}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  <OrderTrackingTimeline tracking={foundOrder.shipping.tracking} />
                </CardContent>
              </Card>
            )}

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Itens do Pedido
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {foundOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium">{item.name}</h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p>Tamanho: {item.size} • Cor: {item.color}</p>
                          <p>Quantidade: {item.quantity}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatCurrency(item.price)} cada
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping and Payment Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Shipping Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Endereço de Entrega
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">{foundOrder.customerName}</p>
                    <p>{foundOrder.shippingAddress.street}, {foundOrder.shippingAddress.number}</p>
                    {foundOrder.shippingAddress.complement && (
                      <p>{foundOrder.shippingAddress.complement}</p>
                    )}
                    <p>{foundOrder.shippingAddress.neighborhood}</p>
                    <p>
                      {foundOrder.shippingAddress.city} - {foundOrder.shippingAddress.state}
                    </p>
                    <p>CEP: {foundOrder.shippingAddress.zipCode}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Informações de Pagamento
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Método:</span>
                      <span className="font-medium">
                        {foundOrder.payment.method === 'credit_card' ? 'Cartão de Crédito' :
                         foundOrder.payment.method === 'debit_card' ? 'Cartão de Débito' :
                         foundOrder.payment.method === 'pix' ? 'PIX' :
                         foundOrder.payment.method === 'boleto' ? 'Boleto' : foundOrder.payment.method}
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <Badge 
                        variant={foundOrder.payment.status === 'paid' ? 'default' : 'secondary'}
                      >
                        {foundOrder.payment.status === 'paid' && 'Pago'}
                        {foundOrder.payment.status === 'pending' && 'Pendente'}
                        {foundOrder.payment.status === 'failed' && 'Falhou'}
                      </Badge>
                    </div>

                    {foundOrder.payment.installments && foundOrder.payment.installments > 1 && (
                      <div className="flex justify-between">
                        <span>Parcelas:</span>
                        <span>{foundOrder.payment.installments}x</span>
                      </div>
                    )}

                    <Separator />
                    
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>{formatCurrency(foundOrder.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Frete:</span>
                        <span>{formatCurrency(foundOrder.shippingCost)}</span>
                      </div>
                      {foundOrder.discount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Desconto:</span>
                          <span>-{formatCurrency(foundOrder.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                        <span>Total:</span>
                        <span>{formatCurrency(foundOrder.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Precisa de Ajuda?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    <span>contato@plusgospelboutique.com</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    <span>(11) 99999-9999</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Entre em contato conosco se tiver dúvidas sobre seu pedido ou precisar de suporte.
                </p>
              </CardContent>
            </Card>

            {/* Return Option */}
            {foundOrder.status === 'delivered' && foundOrder.deliveredAt && (
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold mb-1">Solicitar Devolução</h3>
                      <p className="text-sm text-gray-600">
                        Não ficou satisfeito? Você pode solicitar a devolução em até 30 dias.
                      </p>
                    </div>
                    <Button variant="outline">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Solicitar Devolução
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;