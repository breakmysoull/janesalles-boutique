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
  Truck, 
  Package, 
  MapPin, 
  Clock, 
  DollarSign, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Download, 
  Eye,
  Settings,
  Calculator,
  Globe,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  BarChart3,
  Users,
  Target
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Tipos para frete e logística
interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  provider: string;
  type: 'standard' | 'express' | 'overnight' | 'pickup';
  basePrice: number;
  pricePerKg: number;
  maxWeight: number;
  estimatedDays: string;
  regions: string[];
  active: boolean;
  createdAt: string;
}

interface ShippingZone {
  id: string;
  name: string;
  states: string[];
  cities: string[];
  postalCodes: string[];
  multiplier: number;
  additionalDays: number;
  active: boolean;
}

interface ShippingRule {
  id: string;
  name: string;
  condition: 'weight' | 'value' | 'quantity' | 'destination';
  operator: 'greater' | 'less' | 'equal' | 'between';
  value: number;
  value2?: number;
  action: 'discount' | 'surcharge' | 'free' | 'block';
  actionValue: number;
  active: boolean;
}

interface ShippingOrder {
  id: string;
  orderNumber: string;
  customer: string;
  destination: string;
  method: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'returned';
  trackingCode?: string;
  weight: number;
  value: number;
  shippingCost: number;
  estimatedDelivery: string;
  actualDelivery?: string;
  createdAt: string;
}

// Dados de exemplo
const shippingMethods: ShippingMethod[] = [
  {
    id: '1',
    name: 'Correios PAC',
    description: 'Entrega econômica pelos Correios',
    provider: 'Correios',
    type: 'standard',
    basePrice: 15.00,
    pricePerKg: 2.50,
    maxWeight: 30,
    estimatedDays: '5-10 dias úteis',
    regions: ['Sudeste', 'Sul'],
    active: true,
    createdAt: '2024-01-15'
  },
  {
    id: '2',
    name: 'Correios SEDEX',
    description: 'Entrega expressa pelos Correios',
    provider: 'Correios',
    type: 'express',
    basePrice: 25.00,
    pricePerKg: 4.00,
    maxWeight: 30,
    estimatedDays: '1-3 dias úteis',
    regions: ['Nacional'],
    active: true,
    createdAt: '2024-01-15'
  },
  {
    id: '3',
    name: 'Transportadora Express',
    description: 'Entrega rápida por transportadora',
    provider: 'Express Log',
    type: 'express',
    basePrice: 30.00,
    pricePerKg: 3.50,
    maxWeight: 50,
    estimatedDays: '2-4 dias úteis',
    regions: ['Sudeste', 'Sul', 'Centro-Oeste'],
    active: true,
    createdAt: '2024-01-20'
  },
  {
    id: '4',
    name: 'Retirada na Loja',
    description: 'Cliente retira na loja física',
    provider: 'Próprio',
    type: 'pickup',
    basePrice: 0,
    pricePerKg: 0,
    maxWeight: 999,
    estimatedDays: 'Imediato',
    regions: ['Local'],
    active: true,
    createdAt: '2024-01-10'
  }
];

const shippingZones: ShippingZone[] = [
  {
    id: '1',
    name: 'Região Metropolitana',
    states: ['SP'],
    cities: ['São Paulo', 'Guarulhos', 'Osasco', 'Santo André'],
    postalCodes: ['01000-000', '08000-000'],
    multiplier: 1.0,
    additionalDays: 0,
    active: true
  },
  {
    id: '2',
    name: 'Interior SP',
    states: ['SP'],
    cities: [],
    postalCodes: [],
    multiplier: 1.2,
    additionalDays: 1,
    active: true
  },
  {
    id: '3',
    name: 'Região Sul',
    states: ['PR', 'SC', 'RS'],
    cities: [],
    postalCodes: [],
    multiplier: 1.5,
    additionalDays: 2,
    active: true
  }
];

const shippingRules: ShippingRule[] = [
  {
    id: '1',
    name: 'Frete Grátis acima de R$ 200',
    condition: 'value',
    operator: 'greater',
    value: 200,
    action: 'free',
    actionValue: 0,
    active: true
  },
  {
    id: '2',
    name: 'Taxa adicional para peso > 10kg',
    condition: 'weight',
    operator: 'greater',
    value: 10,
    action: 'surcharge',
    actionValue: 15,
    active: true
  },
  {
    id: '3',
    name: 'Desconto 20% para região metropolitana',
    condition: 'destination',
    operator: 'equal',
    value: 1,
    action: 'discount',
    actionValue: 20,
    active: true
  }
];

const shippingOrders: ShippingOrder[] = [
  {
    id: '1',
    orderNumber: '#12345',
    customer: 'Maria Silva',
    destination: 'São Paulo, SP',
    method: 'Correios SEDEX',
    status: 'shipped',
    trackingCode: 'BR123456789BR',
    weight: 2.5,
    value: 150.00,
    shippingCost: 25.00,
    estimatedDelivery: '2024-01-25',
    createdAt: '2024-01-22'
  },
  {
    id: '2',
    orderNumber: '#12346',
    customer: 'João Santos',
    destination: 'Rio de Janeiro, RJ',
    method: 'Correios PAC',
    status: 'processing',
    weight: 1.8,
    value: 89.90,
    shippingCost: 18.50,
    estimatedDelivery: '2024-01-30',
    createdAt: '2024-01-23'
  },
  {
    id: '3',
    orderNumber: '#12347',
    customer: 'Ana Costa',
    destination: 'Belo Horizonte, MG',
    method: 'Transportadora Express',
    status: 'delivered',
    trackingCode: 'EXP987654321',
    weight: 3.2,
    value: 220.00,
    shippingCost: 0, // Frete grátis
    estimatedDelivery: '2024-01-20',
    actualDelivery: '2024-01-19',
    createdAt: '2024-01-18'
  }
];

export default function Frete() {
  const [activeTab, setActiveTab] = useState('methods');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const { toast } = useToast();

  // Filtros para métodos de frete
  const filteredMethods = useMemo(() => {
    return shippingMethods.filter(method => {
      const matchesSearch = method.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           method.provider.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || 
                           (filterStatus === 'active' && method.active) ||
                           (filterStatus === 'inactive' && !method.active);
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus]);

  // Filtros para pedidos
  const filteredOrders = useMemo(() => {
    return shippingOrders.filter(order => {
      const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.destination.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'Pendente', variant: 'secondary' as const },
      processing: { label: 'Processando', variant: 'default' as const },
      shipped: { label: 'Enviado', variant: 'default' as const },
      delivered: { label: 'Entregue', variant: 'default' as const },
      returned: { label: 'Devolvido', variant: 'destructive' as const },
      active: { label: 'Ativo', variant: 'default' as const },
      inactive: { label: 'Inativo', variant: 'secondary' as const }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'processing': return <RefreshCw className="w-4 h-4 text-blue-500" />;
      case 'shipped': return <Truck className="w-4 h-4 text-purple-500" />;
      case 'delivered': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'returned': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Package className="w-4 h-4 text-gray-500" />;
    }
  };

  const handleExport = (type: string) => {
    let data: any[] = [];
    let filename = '';

    switch (type) {
      case 'methods':
        data = shippingMethods;
        filename = 'metodos-frete.csv';
        break;
      case 'orders':
        data = shippingOrders;
        filename = 'pedidos-frete.csv';
        break;
      case 'zones':
        data = shippingZones;
        filename = 'zonas-frete.csv';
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

  const calculateShipping = (weight: number, value: number, destination: string) => {
    // Lógica simplificada de cálculo de frete
    let baseCost = 15.00;
    let weightCost = weight * 2.50;
    let total = baseCost + weightCost;

    // Aplicar regras
    if (value >= 200) {
      total = 0; // Frete grátis
    } else if (weight > 10) {
      total += 15; // Taxa adicional
    }

    return total;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Truck className="w-6 h-6" />
            Controle de Frete e Logística
          </h1>
          <p className="text-gray-600">
            Gerencie métodos de frete, zonas de entrega e acompanhe pedidos
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => handleExport('methods')} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Método
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Métodos Ativos</p>
                <p className="text-2xl font-bold">{shippingMethods.filter(m => m.active).length}</p>
              </div>
              <Settings className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pedidos Enviados</p>
                <p className="text-2xl font-bold">{shippingOrders.filter(o => o.status === 'shipped').length}</p>
              </div>
              <Truck className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Receita Frete</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(shippingOrders.reduce((sum, order) => sum + order.shippingCost, 0))}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Taxa Entrega</p>
                <p className="text-2xl font-bold">
                  {((shippingOrders.filter(o => o.status === 'delivered').length / shippingOrders.length) * 100).toFixed(1)}%
                </p>
              </div>
              <Target className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="methods">Métodos</TabsTrigger>
          <TabsTrigger value="zones">Zonas</TabsTrigger>
          <TabsTrigger value="rules">Regras</TabsTrigger>
          <TabsTrigger value="orders">Pedidos</TabsTrigger>
          <TabsTrigger value="calculator">Calculadora</TabsTrigger>
        </TabsList>

        {/* Métodos de Frete */}
        <TabsContent value="methods" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar métodos de frete..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="active">Ativos</SelectItem>
                <SelectItem value="inactive">Inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Método</TableHead>
                  <TableHead>Fornecedor</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Preço Base</TableHead>
                  <TableHead>Por Kg</TableHead>
                  <TableHead>Prazo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMethods.map((method) => (
                  <TableRow key={method.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{method.name}</p>
                        <p className="text-sm text-gray-600">{method.description}</p>
                      </div>
                    </TableCell>
                    <TableCell>{method.provider}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {method.type === 'standard' ? 'Padrão' :
                         method.type === 'express' ? 'Expresso' :
                         method.type === 'overnight' ? 'Overnight' : 'Retirada'}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatCurrency(method.basePrice)}</TableCell>
                    <TableCell>{formatCurrency(method.pricePerKg)}</TableCell>
                    <TableCell>{method.estimatedDays}</TableCell>
                    <TableCell>
                      {getStatusBadge(method.active ? 'active' : 'inactive')}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Zonas de Entrega */}
        <TabsContent value="zones" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Zonas de Entrega
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {shippingZones.map((zone) => (
                  <div key={zone.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{zone.name}</h4>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(zone.active ? 'active' : 'inactive')}
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Estados:</p>
                        <p>{zone.states.join(', ')}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Multiplicador:</p>
                        <p>{zone.multiplier}x</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Dias Adicionais:</p>
                        <p>+{zone.additionalDays} dias</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Cidades:</p>
                        <p>{zone.cities.length > 0 ? `${zone.cities.length} cidades` : 'Todas'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Regras de Frete */}
        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Regras de Frete
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {shippingRules.map((rule) => (
                  <div key={rule.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{rule.name}</h4>
                      <div className="flex items-center gap-2">
                        <Switch checked={rule.active} />
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Condição:</p>
                        <p className="capitalize">{rule.condition}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Operador:</p>
                        <p className="capitalize">{rule.operator}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Valor:</p>
                        <p>{rule.value}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Ação:</p>
                        <p className="capitalize">{rule.action}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pedidos */}
        <TabsContent value="orders" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar pedidos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="processing">Processando</SelectItem>
                <SelectItem value="shipped">Enviado</SelectItem>
                <SelectItem value="delivered">Entregue</SelectItem>
                <SelectItem value="returned">Devolvido</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pedido</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Destino</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Rastreamento</TableHead>
                  <TableHead>Valor Frete</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(order.status)}
                        <span className="font-medium">{order.orderNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell>{order.destination}</TableCell>
                    <TableCell>{order.method}</TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>
                      {order.trackingCode ? (
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {order.trackingCode}
                        </code>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>{formatCurrency(order.shippingCost)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Calculadora de Frete */}
        <TabsContent value="calculator" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Calculadora de Frete
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="weight">Peso (kg)</Label>
                  <Input id="weight" type="number" placeholder="2.5" />
                </div>
                <div>
                  <Label htmlFor="value">Valor do Pedido</Label>
                  <Input id="value" type="number" placeholder="150.00" />
                </div>
                <div>
                  <Label htmlFor="destination">CEP Destino</Label>
                  <Input id="destination" placeholder="01234-567" />
                </div>
              </div>
              
              <Button className="w-full">
                <Calculator className="w-4 h-4 mr-2" />
                Calcular Frete
              </Button>

              <div className="border rounded-lg p-4 bg-gray-50">
                <h4 className="font-medium mb-3">Opções de Frete:</h4>
                <div className="space-y-2">
                  {shippingMethods.filter(m => m.active).map((method) => (
                    <div key={method.id} className="flex items-center justify-between p-2 bg-white rounded border">
                      <div>
                        <p className="font-medium">{method.name}</p>
                        <p className="text-sm text-gray-600">{method.estimatedDays}</p>
                      </div>
                      <p className="font-bold">{formatCurrency(method.basePrice + (2.5 * method.pricePerKg))}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}