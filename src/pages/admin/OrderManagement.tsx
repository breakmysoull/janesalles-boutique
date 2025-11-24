import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Package,
  TrendingUp,
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Plus,
  Calendar
} from 'lucide-react';
import { Order, OrderStatus, ReturnRequest } from '@/types/order';
import { useOrder } from '@/contexts/OrderContext';
import { OrderList } from '@/components/order/OrderList';
import { OrderDetails } from '@/components/order/OrderDetails';
import { ReturnManagement } from '@/components/order/ReturnManagement';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface OrderManagementProps {
  className?: string;
}

interface OrderFilters {
  status: OrderStatus | 'all';
  dateRange: 'all' | 'today' | 'week' | 'month' | 'quarter';
  searchTerm: string;
  sortBy: 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
}

export const OrderManagement: React.FC<OrderManagementProps> = ({
  className,
}) => {
  const { orders, returns, updateOrder, isLoading } = useOrder();
  const [activeTab, setActiveTab] = useState('orders');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filters, setFilters] = useState<OrderFilters>({
    status: 'all',
    dateRange: 'all',
    searchTerm: '',
    sortBy: 'date_desc',
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount);
  };

  // Calculate statistics
  const orderStats = useMemo(() => {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const stats = {
      total: orders.length,
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      totalRevenue: 0,
      todayOrders: 0,
      weekOrders: 0,
      monthOrders: 0,
      averageOrderValue: 0,
      pendingReturns: returns.filter(r => r.status === 'requested').length,
    };

    orders.forEach(order => {
      stats[order.status]++;
      stats.totalRevenue += order.totalAmount;
      
      if (order.createdAt >= startOfDay) {
        stats.todayOrders++;
      }
      if (order.createdAt >= startOfWeek) {
        stats.weekOrders++;
      }
      if (order.createdAt >= startOfMonth) {
        stats.monthOrders++;
      }
    });

    stats.averageOrderValue = stats.total > 0 ? stats.totalRevenue / stats.total : 0;

    return stats;
  }, [orders, returns]);

  // Filter orders
  const filteredOrders = useMemo(() => {
    let filtered = [...orders];

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(order => order.status === filters.status);
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let cutoffDate: Date;

      switch (filters.dateRange) {
        case 'today':
          cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          cutoffDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'quarter':
          cutoffDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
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
        order.customerName.toLowerCase().includes(searchLower) ||
        order.customerEmail.toLowerCase().includes(searchLower) ||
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
  }, [orders, filters]);

  const exportOrders = () => {
    const csvContent = [
      ['Pedido', 'Cliente', 'Email', 'Status', 'Valor', 'Data', 'Itens'].join(','),
      ...filteredOrders.map(order => [
        order.orderNumber,
        order.customerName,
        order.customerEmail,
        order.status,
        order.totalAmount.toFixed(2),
        order.createdAt.toISOString().split('T')[0],
        order.items.length,
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pedidos_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOrderUpdate = async (orderId: string, updates: Partial<Order>) => {
    try {
      await updateOrder(orderId, updates);
      toast({
        title: 'Pedido atualizado',
        description: 'As informações do pedido foram atualizadas com sucesso.',
      });
    } catch (error) {
      toast({
        title: 'Erro ao atualizar pedido',
        description: 'Não foi possível atualizar o pedido. Tente novamente.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="w-6 h-6" />
            Gestão de Pedidos
          </h1>
          <p className="text-gray-600">
            Gerencie pedidos, devoluções e acompanhe métricas
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportOrders} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Novo Pedido
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total de Pedidos</p>
                <p className="text-2xl font-bold">{orderStats.total}</p>
                <p className="text-xs text-gray-500">
                  {orderStats.todayOrders} hoje
                </p>
              </div>
              <Package className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Receita Total</p>
                <p className="text-2xl font-bold">{formatCurrency(orderStats.totalRevenue)}</p>
                <p className="text-xs text-gray-500">
                  Ticket médio: {formatCurrency(orderStats.averageOrderValue)}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pendentes</p>
                <p className="text-2xl font-bold text-yellow-600">{orderStats.pending}</p>
                <p className="text-xs text-gray-500">
                  {orderStats.processing} processando
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Devoluções</p>
                <p className="text-2xl font-bold text-orange-600">{orderStats.pendingReturns}</p>
                <p className="text-xs text-gray-500">
                  Aguardando análise
                </p>
              </div>
              <RotateCcw className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Esta Semana</p>
                <p className="text-xl font-bold">{orderStats.weekOrders} pedidos</p>
              </div>
              <Calendar className="w-6 h-6 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Este Mês</p>
                <p className="text-xl font-bold">{orderStats.monthOrders} pedidos</p>
              </div>
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Taxa de Entrega</p>
                <p className="text-xl font-bold">
                  {orderStats.total > 0 
                    ? Math.round((orderStats.delivered / orderStats.total) * 100)
                    : 0
                  }%
                </p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="orders" className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            Pedidos ({orderStats.total})
          </TabsTrigger>
          <TabsTrigger value="returns" className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4" />
            Devoluções ({returns.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Buscar por pedido, cliente ou produto..."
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
                    <SelectItem value="today">Hoje</SelectItem>
                    <SelectItem value="week">Última Semana</SelectItem>
                    <SelectItem value="month">Último Mês</SelectItem>
                    <SelectItem value="quarter">Último Trimestre</SelectItem>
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
          <OrderList
            orders={filteredOrders}
            onOrderSelect={setSelectedOrder}
            onOrderUpdate={handleOrderUpdate}
            isLoading={isLoading}
          />
        </TabsContent>

        <TabsContent value="returns">
          <ReturnManagement />
        </TabsContent>
      </Tabs>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <OrderDetails
              order={selectedOrder}
              onClose={() => setSelectedOrder(null)}
              onUpdate={handleOrderUpdate}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;