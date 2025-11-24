import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Search,
  Filter,
  Download,
  Eye,
  Package,
  Calendar,
  DollarSign,
  TrendingUp,
  ShoppingBag,
  RotateCcw,
  Star,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Order, OrderStatus } from '@/types/order';
import { useOrder } from '@/contexts/OrderContext';
import { useAuth } from '@/contexts/AuthContext';
import { OrderStatusBadge } from '@/components/order/OrderStatusBadge';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface OrderHistoryProps {
  className?: string;
}

interface OrderFilters {
  status: OrderStatus | 'all';
  dateRange: 'all' | 'last_month' | 'last_3_months' | 'last_year';
  searchTerm: string;
  sortBy: 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
}

export const OrderHistory: React.FC<OrderHistoryProps> = ({
  className,
}) => {
  const { user } = useAuth();
  const { orders, isLoading } = useOrder();
  const [filters, setFilters] = useState<OrderFilters>({
    status: 'all',
    dateRange: 'all',
    searchTerm: '',
    sortBy: 'date_desc',
  });
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());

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
    }).format(date);
  };

  // Filter orders for current user
  const userOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(order => 
      order.customerEmail === user.email || order.customerId === user.id
    );
  }, [orders, user]);

  // Apply filters and sorting
  const filteredOrders = useMemo(() => {
    let filtered = [...userOrders];

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(order => order.status === filters.status);
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let cutoffDate: Date;

      switch (filters.dateRange) {
        case 'last_month':
          cutoffDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          break;
        case 'last_3_months':
          cutoffDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
          break;
        case 'last_year':
          cutoffDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          break;
        default:
          cutoffDate = new Date(0);
      }

      filtered = filtered.filter(order => order.createdAt >= cutoffDate);
    }

    // Search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order.orderNumber.toLowerCase().includes(searchLower) ||
        order.items.some(item => 
          item.name.toLowerCase().includes(searchLower)
        )
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date_asc':
          return a.createdAt.getTime() - b.createdAt.getTime();
        case 'amount_desc':
          return b.totalAmount - a.totalAmount;
        case 'amount_asc':
          return a.totalAmount - b.totalAmount;
        case 'date_desc':
        default:
          return b.createdAt.getTime() - a.createdAt.getTime();
      }
    });

    return filtered;
  }, [userOrders, filters]);

  // Calculate statistics
  const orderStats = useMemo(() => {
    const stats = {
      totalOrders: userOrders.length,
      totalSpent: 0,
      averageOrder: 0,
      completedOrders: 0,
      pendingOrders: 0,
    };

    userOrders.forEach(order => {
      stats.totalSpent += order.totalAmount;
      if (order.status === 'delivered') {
        stats.completedOrders++;
      } else if (['pending', 'confirmed', 'processing', 'shipped'].includes(order.status)) {
        stats.pendingOrders++;
      }
    });

    stats.averageOrder = stats.totalOrders > 0 ? stats.totalSpent / stats.totalOrders : 0;

    return stats;
  }, [userOrders]);

  const toggleOrderExpansion = (orderId: string) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  const exportOrders = () => {
    const csvContent = [
      ['Pedido', 'Data', 'Status', 'Valor', 'Itens'].join(','),
      ...filteredOrders.map(order => [
        order.orderNumber,
        formatDate(order.createdAt),
        order.status,
        order.totalAmount.toFixed(2),
        order.items.length,
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meus_pedidos_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReorder = (order: Order) => {
    // In a real app, this would add items to cart
    toast({
      title: 'Itens adicionados ao carrinho',
      description: `${order.items.length} itens do pedido #${order.orderNumber} foram adicionados ao carrinho.`,
    });
  };

  if (!user) {
    return (
      <div className={cn('min-h-screen bg-gray-50 py-8', className)}>
        <div className="container mx-auto px-4 max-w-4xl">
          <Card>
            <CardContent className="p-8 text-center">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold mb-2">
                Faça login para ver seu histórico
              </h3>
              <p className="text-gray-600 mb-4">
                Entre na sua conta para acessar o histórico completo dos seus pedidos.
              </p>
              <Button>
                Fazer Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('min-h-screen bg-gray-50 py-8', className)}>
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <Package className="w-8 h-8" />
              Meus Pedidos
            </h1>
            <p className="text-gray-600">
              Acompanhe todos os seus pedidos e compras
            </p>
          </div>
          <Button onClick={exportOrders} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total de Pedidos</p>
                  <p className="text-2xl font-bold">{orderStats.totalOrders}</p>
                </div>
                <ShoppingBag className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Gasto</p>
                  <p className="text-2xl font-bold">{formatCurrency(orderStats.totalSpent)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Ticket Médio</p>
                  <p className="text-2xl font-bold">{formatCurrency(orderStats.averageOrder)}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Entregues</p>
                  <p className="text-2xl font-bold text-green-600">{orderStats.completedOrders}</p>
                </div>
                <Package className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por número do pedido ou produto..."
                    value={filters.searchTerm}
                    onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters(prev => ({ ...prev, status: value as OrderStatus | 'all' }))}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="confirmed">Confirmado</SelectItem>
                  <SelectItem value="processing">Processando</SelectItem>
                  <SelectItem value="shipped">Enviado</SelectItem>
                  <SelectItem value="delivered">Entregue</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.dateRange}
                onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value as any }))}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Períodos</SelectItem>
                  <SelectItem value="last_month">Último Mês</SelectItem>
                  <SelectItem value="last_3_months">Últimos 3 Meses</SelectItem>
                  <SelectItem value="last_year">Último Ano</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.sortBy}
                onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value as any }))}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date_desc">Mais Recentes</SelectItem>
                  <SelectItem value="date_asc">Mais Antigos</SelectItem>
                  <SelectItem value="amount_desc">Maior Valor</SelectItem>
                  <SelectItem value="amount_asc">Menor Valor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Orders List */}
        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p>Carregando pedidos...</p>
              </CardContent>
            </Card>
          ) : filteredOrders.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Package className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">
                  Nenhum pedido encontrado
                </h3>
                <p className="text-gray-600">
                  {filters.searchTerm || filters.status !== 'all' || filters.dateRange !== 'all'
                    ? 'Tente ajustar os filtros para encontrar seus pedidos.'
                    : 'Você ainda não fez nenhum pedido. Que tal começar suas compras?'
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredOrders.map((order) => {
              const isExpanded = expandedOrders.has(order.id);
              
              return (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    {/* Order Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold">#{order.orderNumber}</h3>
                          <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="text-sm text-gray-600">
                          {formatDate(order.createdAt)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-2xl font-bold">
                          {formatCurrency(order.totalAmount)}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleOrderExpansion(order.id)}
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="w-4 h-4 mr-1" />
                                Menos
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-4 h-4 mr-1" />
                                Detalhes
                              </>
                            )}
                          </Button>
                          
                          {order.status === 'delivered' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleReorder(order)}
                            >
                              <RotateCcw className="w-4 h-4 mr-1" />
                              Comprar Novamente
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Order Items Preview */}
                    <div className="flex gap-2 mb-4">
                      {order.items.slice(0, 4).map((item) => (
                        <img
                          key={item.id}
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 object-cover rounded border"
                        />
                      ))}
                      {order.items.length > 4 && (
                        <div className="w-12 h-12 bg-gray-100 rounded border flex items-center justify-center text-xs font-medium">
                          +{order.items.length - 4}
                        </div>
                      )}
                    </div>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <>
                        <Separator className="my-4" />
                        
                        {/* Items List */}
                        <div className="space-y-3 mb-4">
                          <h4 className="font-medium">Itens do Pedido</h4>
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-16 h-16 object-cover rounded"
                              />
                              <div className="flex-1">
                                <h5 className="font-medium">{item.name}</h5>
                                <p className="text-sm text-gray-600">
                                  {item.size} • {item.color}
                                </p>
                                <p className="text-sm text-gray-600">
                                  Quantidade: {item.quantity}
                                </p>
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

                        {/* Order Summary */}
                        <div className="bg-gray-50 p-4 rounded space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Subtotal:</span>
                            <span>{formatCurrency(order.subtotal)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Frete:</span>
                            <span>{formatCurrency(order.shippingCost)}</span>
                          </div>
                          {order.discount > 0 && (
                            <div className="flex justify-between text-sm text-green-600">
                              <span>Desconto:</span>
                              <span>-{formatCurrency(order.discount)}</span>
                            </div>
                          )}
                          <Separator />
                          <div className="flex justify-between font-semibold">
                            <span>Total:</span>
                            <span>{formatCurrency(order.totalAmount)}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 mt-4">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            Rastrear Pedido
                          </Button>
                          
                          {order.status === 'delivered' && (
                            <Button variant="outline" size="sm">
                              <Star className="w-4 h-4 mr-2" />
                              Avaliar Produtos
                            </Button>
                          )}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Load More */}
        {filteredOrders.length > 0 && (
          <div className="text-center mt-8">
            <p className="text-sm text-gray-600">
              Mostrando {filteredOrders.length} de {userOrders.length} pedidos
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;