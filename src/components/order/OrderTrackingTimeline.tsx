import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  Truck, 
  MapPin, 
  CheckCircle, 
  Clock,
  AlertCircle,
  Home
} from 'lucide-react';
import { TrackingInfo, TrackingEvent } from '@/types/order';
import { cn } from '@/lib/utils';

interface OrderTrackingTimelineProps {
  tracking: TrackingInfo;
  className?: string;
}

export const OrderTrackingTimeline: React.FC<OrderTrackingTimelineProps> = ({
  tracking,
  className,
}) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getEventIcon = (status: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'order_created': <Package className="w-4 h-4" />,
      'payment_confirmed': <CheckCircle className="w-4 h-4" />,
      'preparing': <Clock className="w-4 h-4" />,
      'shipped': <Truck className="w-4 h-4" />,
      'in_transit': <Truck className="w-4 h-4" />,
      'out_for_delivery': <MapPin className="w-4 h-4" />,
      'delivered': <Home className="w-4 h-4" />,
      'exception': <AlertCircle className="w-4 h-4" />,
      'returned': <Package className="w-4 h-4" />,
    };
    
    return iconMap[status] || <Clock className="w-4 h-4" />;
  };

  const getEventColor = (status: string) => {
    const colorMap: Record<string, string> = {
      'order_created': 'bg-blue-500',
      'payment_confirmed': 'bg-green-500',
      'preparing': 'bg-yellow-500',
      'shipped': 'bg-purple-500',
      'in_transit': 'bg-purple-500',
      'out_for_delivery': 'bg-orange-500',
      'delivered': 'bg-green-600',
      'exception': 'bg-red-500',
      'returned': 'bg-gray-500',
    };
    
    return colorMap[status] || 'bg-gray-400';
  };

  const getStatusLabel = (status: string) => {
    const labelMap: Record<string, string> = {
      'order_created': 'Pedido Criado',
      'payment_confirmed': 'Pagamento Confirmado',
      'preparing': 'Preparando Pedido',
      'shipped': 'Enviado',
      'in_transit': 'Em Trânsito',
      'out_for_delivery': 'Saiu para Entrega',
      'delivered': 'Entregue',
      'exception': 'Problema na Entrega',
      'returned': 'Devolvido',
    };
    
    return labelMap[status] || status;
  };

  const sortedEvents = [...tracking.events].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const currentEventIndex = sortedEvents.findIndex(
    event => event.status === tracking.status
  );

  return (
    <Card className={cn('w-full', className)}>
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Tracking Header */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Rastreamento</h3>
              <p className="text-sm text-gray-600">
                Código: <span className="font-mono font-medium">{tracking.code}</span>
              </p>
              <p className="text-sm text-gray-600">
                Transportadora: {tracking.carrier}
              </p>
            </div>
            
            <Badge variant="outline" className="text-sm">
              {getStatusLabel(tracking.status)}
            </Badge>
          </div>

          {/* Estimated Delivery */}
          {tracking.estimatedDelivery && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  Previsão de Entrega
                </span>
              </div>
              <p className="text-blue-700 mt-1">
                {formatDate(tracking.estimatedDelivery)}
              </p>
            </div>
          )}

          {/* Timeline */}
          <div className="relative">
            {sortedEvents.map((event, index) => {
              const isCompleted = index <= currentEventIndex;
              const isCurrent = index === currentEventIndex;
              const isLast = index === sortedEvents.length - 1;

              return (
                <div key={`${event.status}-${event.timestamp}`} className="relative">
                  {/* Timeline Line */}
                  {!isLast && (
                    <div
                      className={cn(
                        'absolute left-6 top-12 w-0.5 h-16 -ml-px',
                        isCompleted ? 'bg-green-500' : 'bg-gray-200'
                      )}
                    />
                  )}

                  {/* Timeline Item */}
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className={cn(
                        'flex items-center justify-center w-12 h-12 rounded-full text-white relative z-10',
                        isCompleted ? getEventColor(event.status) : 'bg-gray-300'
                      )}
                    >
                      {getEventIcon(event.status)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pb-8">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4
                            className={cn(
                              'text-sm font-medium',
                              isCompleted ? 'text-gray-900' : 'text-gray-500'
                            )}
                          >
                            {getStatusLabel(event.status)}
                          </h4>
                          <p
                            className={cn(
                              'text-sm mt-1',
                              isCompleted ? 'text-gray-600' : 'text-gray-400'
                            )}
                          >
                            {event.description}
                          </p>
                          {event.location && (
                            <p
                              className={cn(
                                'text-xs mt-1 flex items-center gap-1',
                                isCompleted ? 'text-gray-500' : 'text-gray-400'
                              )}
                            >
                              <MapPin className="w-3 h-3" />
                              {event.location}
                            </p>
                          )}
                        </div>
                        
                        <div className="text-right">
                          <p
                            className={cn(
                              'text-xs',
                              isCompleted ? 'text-gray-600' : 'text-gray-400'
                            )}
                          >
                            {formatDate(event.timestamp)}
                          </p>
                          {isCurrent && (
                            <Badge variant="default" className="mt-1 text-xs">
                              Atual
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Additional Info */}
          {tracking.url && (
            <div className="pt-4 border-t">
              <a
                href={tracking.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 underline"
              >
                Rastrear no site da transportadora →
              </a>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderTrackingTimeline;