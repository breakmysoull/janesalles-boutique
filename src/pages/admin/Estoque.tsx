import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Minus, 
  Edit, 
  Search, 
  Filter, 
  Download, 
  Upload,
  Eye,
  BarChart3,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Archive,
  ShoppingCart,
  Truck,
  AlertCircle,
  Target,
  Activity
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Tipos para controle de estoque
interface StockItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  size?: string;
  color?: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  reservedStock: number;
  availableStock: number;
  averageCost: number;
  totalValue: number;
  location: string;
  supplier: string;
  lastUpdated: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstock';
}

interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out' | 'adjustment' | 'transfer' | 'return';
  quantity: number;
  reason: string;
  reference?: string;
  cost?: number;
  user: string;
  date: string;
  notes?: string;
}

interface StockAlert {
  id: string;
  type: 'low_stock' | 'out_of_stock' | 'overstock' | 'expiring';
  productId: string;
  productName: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  date: string;
  resolved: boolean;
}

// Dados de exemplo
const stockItems: StockItem[] = [
  {
    id: '1',
    productId: '1',
    productName: 'Vestido Elegante Gospel',
    sku: 'VEG-001-P-AZ',
    category: 'Vestidos',
    size: 'P',
    color: 'Azul',
    currentStock: 5,
    minStock: 10,
    maxStock: 50,
    reservedStock: 2,
    availableStock: 3,
    averageCost: 65.00,
    totalValue: 325.00,
    location: 'A1-B2',
    supplier: 'Fornecedor ABC',
    lastUpdated: '2024-01-23',
    status: 'low_stock'
  },
  {
    id: '2',
    productId: '1',
    productName: 'Vestido Elegante Gospel',
    sku: 'VEG-001-M-AZ',
    category: 'Vestidos',
    size: 'M',
    color: 'Azul',
    currentStock: 15,
    minStock: 10,
    maxStock: 50,
    reservedStock: 3,
    availableStock: 12,
    averageCost: 65.00,
    totalValue: 975.00,
    location: 'A1-B3',
    supplier: 'Fornecedor ABC',
    lastUpdated: '2024-01-23',
    status: 'in_stock'
  },
  {
    id: '3',
    productId: '2',
    productName: 'Blusa Social Feminina',
    sku: 'BSF-002-P-BR',
    category: 'Blusas',
    size: 'P',
    color: 'Branco',
    currentStock: 0,
    minStock: 5,
    maxStock: 30,
    reservedStock: 0,
    availableStock: 0,
    averageCost: 40.00,
    totalValue: 0,
    location: 'B2-C1',
    supplier: 'Fornecedor XYZ',
    lastUpdated: '2024-01-22',
    status: 'out_of_stock'
  },
  {
    id: '4',
    productId: '2',
    productName: 'Blusa Social Feminina',
    sku: 'BSF-002-M-BR',
    category: 'Blusas',
    size: 'M',
    color: 'Branco',
    currentStock: 45,
    minStock: 5,
    maxStock: 30,
    reservedStock: 1,
    availableStock: 44,
    averageCost: 40.00,
    totalValue: 1800.00,
    location: 'B2-C2',
    supplier: 'Fornecedor XYZ',
    lastUpdated: '2024-01-23',
    status: 'overstock'
  }
];

const stockMovements: StockMovement[] = [
  {
    id: '1',
    productId: '1',
    productName: 'Vestido Elegante Gospel',
    type: 'out',
    quantity: 2,
    reason: 'Venda',
    reference: 'Pedido #12345',
    user: 'Sistema',
    date: '2024-01-23 14:30',
    notes: 'Venda online'
  },
  {
    id: '2',
    productId: '2',
    productName: 'Blusa Social Feminina',
    type: 'in',
    quantity: 20,
    reason: 'Compra',
    reference: 'NF 001234',
    cost: 40.00,
    user: 'Admin',
    date: '2024-01-22 09:15',
    notes: 'Reposição de estoque'
  },
  {
    id: '3',
    productId: '1',
    productName: 'Vestido Elegante Gospel',
    type: 'adjustment',
    quantity: -1,
    reason: 'Ajuste de inventário',
    user: 'Admin',
    date: '2024-01-21 16:45',
    notes: 'Produto danificado'
  },
  {
    id: '4',
    productId: '3',
    productName: 'Saia Midi Clássica',
    type: 'return',
    quantity: 1,
    reason: 'Devolução',
    reference: 'Pedido #12340',
    user: 'Sistema',
    date: '2024-01-20 11:20',
    notes: 'Cliente devolveu produto'
  }
];

const stockAlerts: StockAlert[] = [
  {
    id: '1',
    type: 'low_stock',
    productId: '1',
    productName: 'Vestido Elegante Gospel (P, Azul)',
    message: 'Estoque baixo: apenas 5 unidades restantes',
    severity: 'medium',
    date: '2024-01-23',
    resolved: false
  },
  {
    id: '2',
    type: 'out_of_stock',
    productId: '3',
    productName: 'Blusa Social Feminina (P, Branco)',
    message: 'Produto em falta no estoque',
    severity: 'high',
    date: '2024-01-22',
    resolved: false
  },
  {
    id: '3',
    type: 'overstock',
    productId: '4',
    productName: 'Blusa Social Feminina (M, Branco)',
    message: 'Estoque excessivo: 45 unidades (máximo: 30)',
    severity: 'low',
    date: '2024-01-23',
    resolved: false
  }
];

export default function Estoque() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [movementType, setMovementType] = useState<'in' | 'out' | 'adjustment'>('in');
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const { toast } = useToast();

  // Filtros para itens de estoque
  const filteredStockItems = useMemo(() => {
    return stockItems.filter(item => {
      const matchesSearch = item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
      const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [searchTerm, filterStatus, filterCategory]);

  // Filtros para movimentações
  const filteredMovements = useMemo(() => {
    return stockMovements.filter(movement => {
      const matchesSearch = movement.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           movement.reference?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [searchTerm]);

  // Métricas do estoque
  const stockMetrics = useMemo(() => {
    const totalItems = stockItems.length;
    const totalValue = stockItems.reduce((sum, item) => sum + item.totalValue, 0);
    const lowStockItems = stockItems.filter(item => item.status === 'low_stock').length;
    const outOfStockItems = stockItems.filter(item => item.status === 'out_of_stock').length;
    const overstockItems = stockItems.filter(item => item.status === 'overstock').length;
    const totalStock = stockItems.reduce((sum, item) => sum + item.currentStock, 0);
    const reservedStock = stockItems.reduce((sum, item) => sum + item.reservedStock, 0);
    const availableStock = stockItems.reduce((sum, item) => sum + item.availableStock, 0);

    return {
      totalItems,
      totalValue,
      lowStockItems,
      outOfStockItems,
      overstockItems,
      totalStock,
      reservedStock,
      availableStock
    };
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      in_stock: { label: 'Em Estoque', variant: 'default' as const, color: 'text-green-600' },
      low_stock: { label: 'Estoque Baixo', variant: 'secondary' as const, color: 'text-yellow-600' },
      out_of_stock: { label: 'Sem Estoque', variant: 'destructive' as const, color: 'text-red-600' },
      overstock: { label: 'Excesso', variant: 'outline' as const, color: 'text-blue-600' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.in_stock;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in_stock': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'low_stock': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'out_of_stock': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'overstock': return <TrendingUp className="w-4 h-4 text-blue-500" />;
      default: return <Package className="w-4 h-4 text-gray-500" />;
    }
  };

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'in': return <Plus className="w-4 h-4 text-green-500" />;
      case 'out': return <Minus className="w-4 h-4 text-red-500" />;
      case 'adjustment': return <Edit className="w-4 h-4 text-blue-500" />;
      case 'transfer': return <Truck className="w-4 h-4 text-purple-500" />;
      case 'return': return <RefreshCw className="w-4 h-4 text-orange-500" />;
      default: return <Package className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'high': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'low': return <Clock className="w-4 h-4 text-blue-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-500" />;
    }
  };

  const handleStockMovement = (item: StockItem, type: 'in' | 'out' | 'adjustment', quantity: number, reason: string) => {
    // Aqui seria implementada a lógica real de movimentação de estoque
    toast({
      title: "Movimentação registrada",
      description: `${type === 'in' ? 'Entrada' : type === 'out' ? 'Saída' : 'Ajuste'} de ${quantity} unidades registrada com sucesso`
    });
    setIsDialogOpen(false);
  };

  const handleExport = (type: string) => {
    let data: any[] = [];
    let filename = '';

    switch (type) {
      case 'stock':
        data = stockItems;
        filename = 'estoque.csv';
        break;
      case 'movements':
        data = stockMovements;
        filename = 'movimentacoes.csv';
        break;
      case 'alerts':
        data = stockAlerts;
        filename = 'alertas.csv';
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
      title: "Dados exportados",
      description: `${filename} foi baixado com sucesso`
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5 sm:w-6 sm:h-6" />
            Controle de Estoque
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            Gerencie o estoque, movimentações e alertas de produtos
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button onClick={() => handleExport('stock')} variant="outline" className="w-full sm:w-auto">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Nova Movimentação
          </Button>
        </div>
      </div>

      {/* Métricas principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-600 truncate">Valor Total</p>
                <p className="text-xl sm:text-2xl font-bold">{formatCurrency(stockMetrics.totalValue)}</p>
              </div>
              <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8 text-green-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-600 truncate">Itens em Estoque</p>
                <p className="text-xl sm:text-2xl font-bold">{stockMetrics.totalStock.toLocaleString()}</p>
                <p className="text-xs text-gray-500 truncate">
                  {stockMetrics.availableStock} disponíveis
                </p>
              </div>
              <Package className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-600 truncate">Alertas Ativos</p>
                <p className="text-xl sm:text-2xl font-bold">{stockAlerts.filter(a => !a.resolved).length}</p>
                <p className="text-xs text-red-500 truncate">
                  {stockMetrics.outOfStockItems} sem estoque
                </p>
              </div>
              <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-red-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-600 truncate">Produtos Únicos</p>
                <p className="text-xl sm:text-2xl font-bold">{stockMetrics.totalItems}</p>
                <p className="text-xs text-yellow-500 truncate">
                  {stockMetrics.lowStockItems} estoque baixo
                </p>
              </div>
              <Target className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">Visão Geral</TabsTrigger>
          <TabsTrigger value="stock" className="text-xs sm:text-sm">Estoque</TabsTrigger>
          <TabsTrigger value="movements" className="text-xs sm:text-sm">Movimentações</TabsTrigger>
          <TabsTrigger value="alerts" className="text-xs sm:text-sm">Alertas</TabsTrigger>
        </TabsList>

        {/* Visão Geral */}
        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Status do Estoque */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
                  Status do Estoque
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between p-2 sm:p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                      <span className="text-sm sm:text-base">Em Estoque</span>
                    </div>
                    <span className="font-bold text-sm sm:text-base">{stockItems.filter(i => i.status === 'in_stock').length}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 sm:p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" />
                      <span className="text-sm sm:text-base">Estoque Baixo</span>
                    </div>
                    <span className="font-bold text-sm sm:text-base">{stockMetrics.lowStockItems}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 sm:p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                      <span className="text-sm sm:text-base">Sem Estoque</span>
                    </div>
                    <span className="font-bold text-sm sm:text-base">{stockMetrics.outOfStockItems}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 sm:p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                      <span className="text-sm sm:text-base">Excesso</span>
                    </div>
                    <span className="font-bold text-sm sm:text-base">{stockMetrics.overstockItems}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Últimas Movimentações */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
                  Últimas Movimentações
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 sm:space-y-3">
                  {stockMovements.slice(0, 5).map((movement) => (
                    <div key={movement.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {getMovementIcon(movement.type)}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-medium truncate">{movement.productName}</p>
                          <p className="text-xs text-gray-500 truncate">{movement.reason}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={cn("text-xs sm:text-sm font-bold", 
                          movement.type === 'in' ? 'text-green-600' : 
                          movement.type === 'out' ? 'text-red-600' : 'text-blue-600'
                        )}>
                          {movement.type === 'in' ? '+' : movement.type === 'out' ? '-' : '±'}{movement.quantity}
                        </p>
                        <p className="text-xs text-gray-500">{movement.date.split(' ')[0]}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Alertas Recentes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
                Alertas Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 sm:space-y-3">
                {stockAlerts.filter(alert => !alert.resolved).slice(0, 5).map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-2 sm:p-3 border rounded-lg">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                      {getAlertIcon(alert.severity)}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm sm:text-base truncate">{alert.productName}</p>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">{alert.message}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                      <Badge variant={alert.severity === 'high' ? 'destructive' : 
                                   alert.severity === 'medium' ? 'secondary' : 'outline'}
                             className="text-xs">
                        {alert.severity === 'high' ? 'Alta' : 
                         alert.severity === 'medium' ? 'Média' : 'Baixa'}
                      </Badge>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Estoque */}
        <TabsContent value="stock" className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar produtos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="in_stock">Em Estoque</SelectItem>
                <SelectItem value="low_stock">Estoque Baixo</SelectItem>
                <SelectItem value="out_of_stock">Sem Estoque</SelectItem>
                <SelectItem value="overstock">Excesso</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Categorias</SelectItem>
                <SelectItem value="Vestidos">Vestidos</SelectItem>
                <SelectItem value="Blusas">Blusas</SelectItem>
                <SelectItem value="Saias">Saias</SelectItem>
                <SelectItem value="Conjuntos">Conjuntos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Localização</TableHead>
                  <TableHead>Atual</TableHead>
                  <TableHead>Disponível</TableHead>
                  <TableHead>Reservado</TableHead>
                  <TableHead>Min/Max</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStockItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(item.status)}
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-gray-600">
                            {item.size && `${item.size} • `}{item.color}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {item.sku}
                      </code>
                    </TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell className="font-bold">{item.currentStock}</TableCell>
                    <TableCell className="text-green-600">{item.availableStock}</TableCell>
                    <TableCell className="text-orange-600">{item.reservedStock}</TableCell>
                    <TableCell className="text-sm">
                      {item.minStock} / {item.maxStock}
                    </TableCell>
                    <TableCell>{formatCurrency(item.totalValue)}</TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => {
                            setSelectedItem(item);
                            setIsDialogOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Movimentações */}
        <TabsContent value="movements" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar movimentações..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={() => handleExport('movements')} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Produto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead>Referência</TableHead>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Custo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMovements.map((movement) => (
                  <TableRow key={movement.id}>
                    <TableCell>{movement.date}</TableCell>
                    <TableCell>{movement.productName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getMovementIcon(movement.type)}
                        <span className="capitalize">
                          {movement.type === 'in' ? 'Entrada' :
                           movement.type === 'out' ? 'Saída' :
                           movement.type === 'adjustment' ? 'Ajuste' :
                           movement.type === 'transfer' ? 'Transferência' : 'Devolução'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={cn("font-bold",
                        movement.type === 'in' ? 'text-green-600' :
                        movement.type === 'out' ? 'text-red-600' : 'text-blue-600'
                      )}>
                        {movement.type === 'in' ? '+' : movement.type === 'out' ? '-' : '±'}{movement.quantity}
                      </span>
                    </TableCell>
                    <TableCell>{movement.reason}</TableCell>
                    <TableCell>
                      {movement.reference ? (
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {movement.reference}
                        </code>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>{movement.user}</TableCell>
                    <TableCell>
                      {movement.cost ? formatCurrency(movement.cost) : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Alertas */}
        <TabsContent value="alerts" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Alertas de Estoque</h3>
            <Button onClick={() => handleExport('alerts')} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>

          <div className="space-y-4">
            {stockAlerts.map((alert) => (
              <Card key={alert.id} className={cn("border-l-4",
                alert.severity === 'high' ? 'border-l-red-500' :
                alert.severity === 'medium' ? 'border-l-yellow-500' : 'border-l-blue-500'
              )}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getAlertIcon(alert.severity)}
                      <div>
                        <h4 className="font-medium">{alert.productName}</h4>
                        <p className="text-sm text-gray-600">{alert.message}</p>
                        <p className="text-xs text-gray-500">{alert.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={alert.severity === 'high' ? 'destructive' : 
                                   alert.severity === 'medium' ? 'secondary' : 'outline'}>
                        {alert.severity === 'high' ? 'Alta' : 
                         alert.severity === 'medium' ? 'Média' : 'Baixa'}
                      </Badge>
                      {!alert.resolved && (
                        <Button variant="outline" size="sm">
                          Resolver
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog para Movimentação de Estoque */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Movimentação de Estoque</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Produto</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um produto" />
                </SelectTrigger>
                <SelectContent>
                  {stockItems.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.productName} ({item.sku})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Tipo de Movimentação</Label>
              <Select value={movementType} onValueChange={(value: any) => setMovementType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">Entrada</SelectItem>
                  <SelectItem value="out">Saída</SelectItem>
                  <SelectItem value="adjustment">Ajuste</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Quantidade</Label>
              <Input type="number" placeholder="0" />
            </div>

            <div>
              <Label>Motivo</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o motivo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="purchase">Compra</SelectItem>
                  <SelectItem value="sale">Venda</SelectItem>
                  <SelectItem value="return">Devolução</SelectItem>
                  <SelectItem value="damage">Produto danificado</SelectItem>
                  <SelectItem value="inventory">Ajuste de inventário</SelectItem>
                  <SelectItem value="transfer">Transferência</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Referência (opcional)</Label>
              <Input placeholder="Ex: Pedido #12345, NF 001234" />
            </div>

            <div>
              <Label>Observações</Label>
              <Textarea placeholder="Observações adicionais..." rows={3} />
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={() => setIsDialogOpen(false)} variant="outline" className="flex-1">
                Cancelar
              </Button>
              <Button className="flex-1">
                Registrar Movimentação
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}