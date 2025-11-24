import React from 'react';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  CheckCircle, 
  Package, 
  Truck, 
  Home, 
  XCircle, 
  RotateCcw 
} from 'lucide-react';
import { OrderStatus } from '@/types/order';
import { cn } from '@/lib/utils';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
  showIcon?: boolean;
}

const statusConfig = {
  pending: {
    label: 'Pendente',
    variant: 'secondary' as const,
    icon: Clock,
    className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  },
  paid: {
    label: 'Pago',
    variant: 'default' as const,
    icon: CheckCircle,
    className: 'bg-green-100 text-green-800 hover:bg-green-200',
  },
  processing: {
    label: 'Preparando',
    variant: 'default' as const,
    icon: Package,
    className: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
  },
  shipped: {
    label: 'Enviado',
    variant: 'default' as const,
    icon: Truck,
    className: 'bg-purple-100 text-purple-800 hover:bg-purple-200',
  },
  delivered: {
    label: 'Entregue',
    variant: 'default' as const,
    icon: Home,
    className: 'bg-green-100 text-green-800 hover:bg-green-200',
  },
  cancelled: {
    label: 'Cancelado',
    variant: 'destructive' as const,
    icon: XCircle,
    className: 'bg-red-100 text-red-800 hover:bg-red-200',
  },
  returned: {
    label: 'Devolvido',
    variant: 'secondary' as const,
    icon: RotateCcw,
    className: 'bg-orange-100 text-orange-800 hover:bg-orange-200',
  },
};

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({
  status,
  className,
  showIcon = true,
}) => {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant={config.variant}
      className={cn(config.className, className)}
    >
      {showIcon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </Badge>
  );
};

export default OrderStatusBadge;