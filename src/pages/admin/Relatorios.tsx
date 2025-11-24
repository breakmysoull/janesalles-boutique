import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package,
  Download,
  Calendar,
  Filter,
  Eye,
  FileText,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Target,
  Percent,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Dados de exemplo para relatórios
const salesData = [
  { month: 'Jan', vendas: 45000, pedidos: 120, clientes: 89 },
  { month: 'Fev', vendas: 52000, pedidos: 145, clientes: 102 },
  { month: 'Mar', vendas: 48000, pedidos: 132, clientes: 95 },
  { month: 'Abr', vendas: 61000, pedidos: 168, clientes: 118 },
  { month: 'Mai', vendas: 55000, pedidos: 152, clientes: 108 },
  { month: 'Jun', vendas: 67000, pedidos: 189, clientes: 134 },
  { month: 'Jul', vendas: 72000, pedidos: 201, clientes: 145 },
  { month: 'Ago', vendas: 69000, pedidos: 195, clientes: 139 },
  { month: 'Set', vendas: 58000, pedidos: 164, clientes: 117 },
  { month: 'Out', vendas: 63000, pedidos: 178, clientes: 128 },
  { month: 'Nov', vendas: 71000, pedidos: 198, clientes: 142 },
  { month: 'Dez', vendas: 78000, pedidos: 215, clientes: 156 }
];

const productSalesData = [
  { name: 'Vestidos', value: 35, sales: 125000, color: '#8884d8' },
  { name: 'Blusas', value: 25, sales: 89000, color: '#82ca9d' },
  { name: 'Saias', value: 20, sales: 71000, color: '#ffc658' },
  { name: 'Calças', value: 12, sales: 43000, color: '#ff7300' },
  { name: 'Acessórios', value: 8, sales: 28000, color: '#00ff88' }
];

const dailySalesData = [
  { day: 'Seg', vendas: 8500, pedidos: 23 },
  { day: 'Ter', vendas: 9200, pedidos: 28 },
  { day: 'Qua', vendas: 7800, pedidos: 21 },
  { day: 'Qui', vendas: 10500, pedidos: 31 },
  { day: 'Sex', vendas: 12300, pedidos: 35 },
  { day: 'Sáb', vendas: 15600, pedidos: 42 },
  { day: 'Dom', vendas: 11200, pedidos: 29 }
];

const topProducts = [
  { id: 1, name: 'Vestido Floral Primavera', sales: 156, revenue: 23400, growth: 12.5 },
  { id: 2, name: 'Blusa Elegante Branca', sales: 134, revenue: 18760, growth: 8.3 },
  { id: 3, name: 'Saia Midi Clássica', sales: 98, revenue: 14700, growth: -2.1 },
  { id: 4, name: 'Vestido Longo Festa', sales: 87, revenue: 26100, growth: 15.7 },
  { id: 5, name: 'Conjunto Casual', sales: 76, revenue: 11400, growth: 5.2 }
];

const customerMetrics = [
  { metric: 'Novos Clientes', value: 234, change: 12.5, period: 'Este mês' },
  { metric: 'Clientes Recorrentes', value: 567, change: 8.3, period: 'Este mês' },
  { metric: 'Taxa de Retenção', value: 68.5, change: 3.2, period: 'Este mês', isPercentage: true },
  { metric: 'Ticket Médio', value: 187.50, change: -1.8, period: 'Este mês', isCurrency: true }
];

interface ReportFilters {
  dateRange: string;
  category: string;
  status: string;
}

export default function Relatorios() {
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState<ReportFilters>({
    dateRange: 'last30days',
    category: 'all',
    status: 'all'
  });
  const { toast } = useToast();

  // Calcular métricas principais
  const totalSales = useMemo(() => {
    return salesData.reduce((sum, item) => sum + item.vendas, 0);
  }, []);

  const totalOrders = useMemo(() => {
    return salesData.reduce((sum, item) => sum + item.pedidos, 0);
  }, []);

  const totalCustomers = useMemo(() => {
    return salesData.reduce((sum, item) => sum + item.clientes, 0);
  }, []);

  const averageOrderValue = useMemo(() => {
    return totalSales / totalOrders;
  }, [totalSales, totalOrders]);

  const handleExportReport = (type: string) => {
    let data: any[] = [];
    let filename = '';

    switch (type) {
      case 'sales':
        data = salesData;
        filename = 'relatorio-vendas.csv';
        break;
      case 'products':
        data = topProducts;
        filename = 'relatorio-produtos.csv';
        break;
      case 'customers':
        data = customerMetrics;
        filename = 'relatorio-clientes.csv';
        break;
      default:
        return;
    }

    const csvContent = [
      Object.keys(data[0]).join(','),
      ...data.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Relatório exportado",
      description: `${filename} foi baixado com sucesso`
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getChangeIcon = (change: number) => {
    return change >= 0 ? (
      <TrendingUp className="h-4 w-4 text-green-500" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-500" />
    );
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />
            Relatórios e Analytics
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            Acompanhe o desempenho das vendas e métricas do negócio
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Select value={filters.dateRange} onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value }))}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Hoje</SelectItem>
              <SelectItem value="yesterday">Ontem</SelectItem>
              <SelectItem value="last7days">Últimos 7 dias</SelectItem>
              <SelectItem value="last30days">Últimos 30 dias</SelectItem>
              <SelectItem value="last90days">Últimos 90 dias</SelectItem>
              <SelectItem value="thisyear">Este ano</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => handleExportReport('sales')} variant="outline" className="w-full sm:w-auto">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Main Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-600 truncate">Vendas Totais</p>
                <p className="text-xl sm:text-2xl font-bold">{formatCurrency(totalSales)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getChangeIcon(12.5)}
                  <span className={cn("text-xs sm:text-sm", getChangeColor(12.5))}>
                    +12.5% vs mês anterior
                  </span>
                </div>
              </div>
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-green-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-600 truncate">Total de Pedidos</p>
                <p className="text-xl sm:text-2xl font-bold">{totalOrders.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getChangeIcon(8.3)}
                  <span className={cn("text-xs sm:text-sm", getChangeColor(8.3))}>
                    +8.3% vs mês anterior
                  </span>
                </div>
              </div>
              <ShoppingCart className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-600 truncate">Clientes Únicos</p>
                <p className="text-xl sm:text-2xl font-bold">{totalCustomers.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getChangeIcon(15.7)}
                  <span className={cn("text-xs sm:text-sm", getChangeColor(15.7))}>
                    +15.7% vs mês anterior
                  </span>
                </div>
              </div>
              <Users className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-600 truncate">Ticket Médio</p>
                <p className="text-xl sm:text-2xl font-bold">{formatCurrency(averageOrderValue)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getChangeIcon(-2.1)}
                  <span className={cn("text-xs sm:text-sm", getChangeColor(-2.1))}>
                    -2.1% vs mês anterior
                  </span>
                </div>
              </div>
              <Target className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Different Reports */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">Visão Geral</TabsTrigger>
          <TabsTrigger value="sales" className="text-xs sm:text-sm">Vendas</TabsTrigger>
          <TabsTrigger value="products" className="text-xs sm:text-sm">Produtos</TabsTrigger>
          <TabsTrigger value="customers" className="text-xs sm:text-sm">Clientes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Sales Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
                  Tendência de Vendas (12 meses)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="month" 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Area type="monotone" dataKey="vendas" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Product Categories Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <PieChartIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  Vendas por Categoria
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={productSalesData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={70}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {productSalesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                Performance Semanal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={dailySalesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="day" 
                    fontSize={12}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    fontSize={12}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="vendas" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Monthly Sales Chart */}
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <CardTitle className="text-base sm:text-lg">Vendas Mensais</CardTitle>
                  <Button onClick={() => handleExportReport('sales')} variant="outline" size="sm" className="w-full sm:w-auto">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="month" 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Line type="monotone" dataKey="vendas" stroke="#8884d8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Orders Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Pedidos Mensais</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="month" 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip />
                    <Bar dataKey="pedidos" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <CardTitle className="text-base sm:text-lg">Top 5 Produtos Mais Vendidos</CardTitle>
                <Button onClick={() => handleExportReport('products')} variant="outline" size="sm" className="w-full sm:w-auto">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 sm:space-y-4">
                {topProducts.map((product, index) => (
                  <div key={product.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 border rounded-lg gap-3">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <div className="flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 bg-primary/10 rounded-full flex-shrink-0">
                        <span className="text-xs sm:text-sm font-bold">#{index + 1}</span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-medium text-sm sm:text-base truncate">{product.name}</h4>
                        <p className="text-xs sm:text-sm text-gray-600">{product.sales} vendas</p>
                      </div>
                    </div>
                    <div className="text-right w-full sm:w-auto">
                      <p className="font-bold text-sm sm:text-base">{formatCurrency(product.revenue)}</p>
                      <div className="flex items-center gap-1 justify-end">
                        {getChangeIcon(product.growth)}
                        <span className={cn("text-xs sm:text-sm", getChangeColor(product.growth))}>
                          {product.growth > 0 ? '+' : ''}{product.growth}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Vendas por Categoria</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={productSalesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    fontSize={12}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    fontSize={12}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="sales" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {customerMetrics.map((metric, index) => (
              <Card key={index}>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm text-gray-600 truncate">{metric.metric}</p>
                      <p className="text-lg sm:text-2xl font-bold">
                        {metric.isCurrency ? formatCurrency(metric.value) :
                         metric.isPercentage ? formatPercentage(metric.value) :
                         metric.value.toLocaleString()}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        {getChangeIcon(metric.change)}
                        <span className={cn("text-xs sm:text-sm", getChangeColor(metric.change))}>
                          {metric.change > 0 ? '+' : ''}{metric.change}% {metric.period}
                        </span>
                      </div>
                    </div>
                    <Users className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <CardTitle className="text-base sm:text-lg">Crescimento de Clientes</CardTitle>
                <Button onClick={() => handleExportReport('customers')} variant="outline" size="sm" className="w-full sm:w-auto">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="month" 
                    fontSize={12}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    fontSize={12}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Line type="monotone" dataKey="clientes" stroke="#82ca9d" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}