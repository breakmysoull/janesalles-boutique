import React from 'react';
import { useCart } from '@/contexts/CartContext';
import { Calendar, Clock, Truck, MapPin } from 'lucide-react';

export const DeliveryEstimate: React.FC = () => {
  const { selectedShipping, shippingAddress, getDeliveryEstimate } = useCart();

  if (!selectedShipping || !shippingAddress) {
    return null;
  }

  const estimate = getDeliveryEstimate(selectedShipping.type, shippingAddress.zipCode);

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
  };

  const getShippingIcon = (type: string) => {
    switch (type) {
      case 'express':
        return <Clock className="w-5 h-5 text-green-600" />;
      case 'sedex':
        return <Truck className="w-5 h-5 text-blue-600" />;
      default:
        return <Calendar className="w-5 h-5 text-gray-600" />;
    }
  };

  const getShippingColor = (type: string) => {
    switch (type) {
      case 'express':
        return 'border-green-200 bg-green-50';
      case 'sedex':
        return 'border-blue-200 bg-blue-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getDeliveryMessage = (type: string, businessDays: number) => {
    const today = new Date();
    const deliveryDate = new Date(today);
    
    // Adicionar dias úteis
    let addedDays = 0;
    while (addedDays < businessDays) {
      deliveryDate.setDate(deliveryDate.getDate() + 1);
      const dayOfWeek = deliveryDate.getDay();
      // Pular fins de semana (0 = domingo, 6 = sábado)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        addedDays++;
      }
    }

    const isToday = businessDays === 0;
    const isTomorrow = businessDays === 1;

    if (isToday) {
      return {
        title: 'Entrega Hoje!',
        subtitle: 'Pedidos até 14h',
        color: 'text-green-600',
        urgent: true,
      };
    } else if (isTomorrow) {
      return {
        title: 'Entrega Amanhã',
        subtitle: formatDate(deliveryDate),
        color: 'text-blue-600',
        urgent: true,
      };
    } else {
      return {
        title: `Entrega em ${businessDays} dias úteis`,
        subtitle: `Até ${formatDate(deliveryDate)}`,
        color: 'text-gray-700',
        urgent: false,
      };
    }
  };

  const deliveryInfo = getDeliveryMessage(selectedShipping.type, estimate.businessDays);

  return (
    <div className={`border rounded-lg p-4 ${getShippingColor(selectedShipping.type)}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-1">
          {getShippingIcon(selectedShipping.type)}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className={`font-semibold ${deliveryInfo.color}`}>
              {deliveryInfo.title}
            </h3>
            {deliveryInfo.urgent && (
              <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">
                Urgente
              </span>
            )}
          </div>
          
          <p className="text-sm text-gray-600 mb-3">
            {deliveryInfo.subtitle}
          </p>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">
                CEP: {shippingAddress.zipCode} - {shippingAddress.city}, {shippingAddress.state}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-sm">
              <Truck className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">
                {selectedShipping.name} - {selectedShipping.description}
              </span>
            </div>
          </div>

          {estimate.businessDays > 0 && (
            <div className="mt-3 p-2 bg-white rounded border border-gray-200">
              <p className="text-xs text-gray-600">
                <strong>Observação:</strong> Prazo em dias úteis. Não inclui sábados, domingos e feriados.
                {estimate.businessDays <= 2 && ' Entrega expressa disponível!'}
              </p>
            </div>
          )}

          {selectedShipping.type === 'express' && (
            <div className="mt-3 flex items-center gap-2 text-sm text-green-700 bg-green-100 p-2 rounded">
              <Clock className="w-4 h-4" />
              <span className="font-medium">
                Entrega expressa: Receba hoje mesmo se pedido até 14h!
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};