import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Package, 
  User, 
  MapPin, 
  CreditCard, 
  Truck, 
  Calendar,
  DollarSign,
  Phone,
  Mail,
  Copy,
  ExternalLink,
  RotateCcw,
  Edit
} from 'lucide-react';
import { Order, OrderStatus } from '@/types/order';
import { useOrder } from '@/contexts/OrderContext';
import OrderStatusBadge from './OrderStatusBadge';
import OrderTrackingTimeline from './OrderTrackingTimeline';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface OrderDetailsProps {
  order: Order;
  onStatusUpdate?: (orderId: string, status: OrderStatus) => void;
  onReturnRequest?: (orderId: string) => void;
  className?: string;
  showActions?: boolean;
}

export const OrderDetails: React.FC<OrderDetailsProps> = ({
  order,
  onStatusUpdate,
  onReturnRequest,
  className,
  showActions = true,
}) => {
  const { updateOrderStatus, isLoading } = useOrder();
  const [showTrackingDialog, setShowTrackingDialog] = useState(false);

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

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copiado!',
      description: `${label} copiado para a área de transferência.`,
    });
  };

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    try {
      await updateOrderStatus(order.id, newStatus);
      onStatusUpdate?.(order.id, newStatus);
      toast({
        title: 'Status atualizado',
        description: `Pedido ${order.orderNumber} atualizado para ${newStatus}.`,
      });
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar o status do pedido.',
        variant: 'destructive',
      });
    }
  };

  const canRequestReturn = () => {
    return ['delivered'].includes(order.status) && 
           new Date().getTime() - order.deliveredAt!.getTime() <= 30 * 24 * 60 * 60 * 1000; // 30 days
  };

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const statusFlow: Record<OrderStatus, OrderStatus | null> = {
      pending: 'paid',
      paid: 'processing',
      processing: 'shipped',
      shipped: 'delivered',
      delivered: null,
      cancelled: null,
      returned: null,
    };
    return statusFlow[currentStatus];
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Order Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-3">
                <Package className="w-6 h-6" />
                Pedido #{order.orderNumber}
                <OrderStatusBadge status={order.status} />
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Criado em {formatDate(order.createdAt)}
              </p>
            </div>
            
            {showActions && (
              <div className="flex gap-2">
                {getNextStatus(order.status) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusUpdate(getNextStatus(order.status)!)}
                    disabled={isLoading}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Avançar Status
                  </Button>
                )}
                
                {canRequestReturn() && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onReturnRequest?.(order.id)}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Solicitar Devolução
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Informações do Cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-600">Nome</label>
              <p className="font-medium">{order.customerName}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Email</label>
              <div className="flex items-center gap-2">
                <p>{order.customerEmail}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(order.customerEmail, 'Email')}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Informações de Pagamento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-600">Método</label>
              <p className="font-medium">{order.payment.method}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Status</label>
              <Badge variant={order.payment.status === 'paid' ? 'default' : 'secondary'}>
                {order.payment.status}
              </Badge>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">ID da Transação</label>
              <div className="flex items-center gap-2">
                <p className="font-mono text-sm">{order.payment.transactionId}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(order.payment.transactionId, 'ID da transação')}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
            {order.payment.installments && (
              <div>
                <label className="text-sm font-medium text-gray-600">Parcelas</label>
                <p>{order.payment.installments}x de {formatCurrency(order.payment.amount / order.payment.installments)}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Shipping Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Endereço de Entrega
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="font-medium">
              {order.shippingAddress.street}, {order.shippingAddress.number}
            </p>
            {order.shippingAddress.complement && (
              <p className="text-gray-600">{order.shippingAddress.complement}</p>
            )}
            <p className="text-gray-600">
              {order.shippingAddress.neighborhood}, {order.shippingAddress.city} - {order.shippingAddress.state}
            </p>
            <p className="text-gray-600">
              CEP: {order.shippingAddress.zipCode}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Shipping & Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="w-5 h-5" />
            Envio e Rastreamento
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Método de Envio</label>
              <p className="font-medium">{order.shipping.method}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Custo do Frete</label>
              <p className="font-medium">{formatCurrency(order.shipping.cost)}</p>
            </div>
          </div>

          {order.shipping.tracking && (
            <div className="space-y-3">
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-600">Código de Rastreamento</label>
                  <div className="flex items-center gap-2">
                    <p className="font-mono font-medium">{order.shipping.tracking.code}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(order.shipping.tracking!.code, 'Código de rastreamento')}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    {order.shipping.tracking.url && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(order.shipping.tracking!.url, '_blank')}
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
                
                <Dialog open={showTrackingDialog} onOpenChange={setShowTrackingDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      Ver Rastreamento
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Rastreamento do Pedido #{order.orderNumber}</DialogTitle>
                    </DialogHeader>
                    <OrderTrackingTimeline tracking={order.shipping.tracking} />
                  </DialogContent>
                </Dialog>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">Transportadora</label>
                <p>{order.shipping.tracking.carrier}</p>
              </div>

              {order.shipping.tracking.estimatedDelivery && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Previsão de Entrega</label>
                  <p>{formatDate(order.shipping.tracking.estimatedDelivery)}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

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
            {order.items.map((item, index) => (
              <div key={item.id}>
                <div className="flex items-start gap-4">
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
                      <p className="font-medium">
                        {formatCurrency(item.price)} cada
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
                {index < order.items.length - 1 && <Separator className="mt-4" />}
              </div>
            ))}
          </div>

          <Separator className="my-4" />

          {/* Order Summary */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Frete</span>
              <span>{formatCurrency(order.shippingCost)}</span>
            </div>
            {order.tax > 0 && (
              <div className="flex justify-between text-sm">
                <span>Impostos</span>
                <span>{formatCurrency(order.tax)}</span>
              </div>
            )}
            {order.discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Desconto</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-medium text-lg">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Order Notes */}
      {order.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Observações</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{order.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default OrderDetails;