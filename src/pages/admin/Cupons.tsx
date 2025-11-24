import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Download, 
  Copy,
  Calendar,
  Percent,
  DollarSign,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Gift
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Coupon } from '@/types/cart';
import { cn } from '@/lib/utils';

// Dados de exemplo expandidos
const mockCoupons: Coupon[] = [
  {
    id: '1',
    code: 'DESCONTO10',
    type: 'percentage',
    value: 10,
    description: '10% de desconto em toda a loja',
    isActive: true,
    expiresAt: new Date('2024-12-31'),
    minOrderValue: 50,
    maxDiscount: 100,
    usageLimit: 1000,
    usedCount: 245
  },
  {
    id: '2',
    code: 'FRETE-GRATIS',
    type: 'freeShipping',
    value: 0,
    description: 'Frete grátis para pedidos acima de R$ 100',
    isActive: true,
    expiresAt: new Date('2024-11-30'),
    minOrderValue: 100,
    usageLimit: 500,
    usedCount: 89
  },
  {
    id: '3',
    code: 'PRIMEIRA-COMPRA',
    type: 'percentage',
    value: 15,
    description: '15% de desconto para primeira compra',
    isActive: true,
    expiresAt: new Date('2024-12-31'),
    minOrderValue: 0,
    maxDiscount: 50,
    usageLimit: null,
    usedCount: 1234
  },
  {
    id: '4',
    code: 'BLACK-FRIDAY',
    type: 'percentage',
    value: 30,
    description: 'Black Friday - 30% OFF',
    isActive: false,
    expiresAt: new Date('2024-11-29'),
    minOrderValue: 150,
    maxDiscount: 200,
    usageLimit: 2000,
    usedCount: 1876
  },
  {
    id: '5',
    code: 'VOLTA10',
    type: 'percentage',
    value: 10,
    description: 'Cupom de carrinho abandonado',
    isActive: true,
    expiresAt: new Date('2024-12-31'),
    minOrderValue: 0,
    maxDiscount: 30,
    usageLimit: null,
    usedCount: 567
  }
];

interface CouponFormData {
  code: string;
  type: 'percentage' | 'fixed' | 'freeShipping';
  value: number;
  description: string;
  isActive: boolean;
  expiresAt: string;
  minOrderValue: number;
  maxDiscount?: number;
  usageLimit?: number;
}

const initialFormData: CouponFormData = {
  code: '',
  type: 'percentage',
  value: 0,
  description: '',
  isActive: true,
  expiresAt: '',
  minOrderValue: 0,
  maxDiscount: undefined,
  usageLimit: undefined
};

export default function Cupons() {
  const [coupons, setCoupons] = useState<Coupon[]>(mockCoupons);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'expired'>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [formData, setFormData] = useState<CouponFormData>(initialFormData);
  const { toast } = useToast();

  // Filtrar cupons
  const filteredCoupons = useMemo(() => {
    return coupons.filter(coupon => {
      const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           coupon.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const now = new Date();
      const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < now;
      
      let matchesFilter = true;
      switch (filterStatus) {
        case 'active':
          matchesFilter = coupon.isActive && !isExpired;
          break;
        case 'inactive':
          matchesFilter = !coupon.isActive;
          break;
        case 'expired':
          matchesFilter = isExpired;
          break;
      }
      
      return matchesSearch && matchesFilter;
    });
  }, [coupons, searchTerm, filterStatus]);

  // Estatísticas
  const stats = useMemo(() => {
    const now = new Date();
    const active = coupons.filter(c => c.isActive && (!c.expiresAt || new Date(c.expiresAt) >= now)).length;
    const expired = coupons.filter(c => c.expiresAt && new Date(c.expiresAt) < now).length;
    const totalUsage = coupons.reduce((sum, c) => sum + c.usedCount, 0);
    const avgUsage = totalUsage / coupons.length;

    return { active, expired, totalUsage, avgUsage };
  }, [coupons]);

  const handleInputChange = (field: keyof CouponFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.code.trim()) {
      toast({
        title: "Erro",
        description: "Código do cupom é obrigatório",
        variant: "destructive"
      });
      return;
    }

    // Verificar se código já existe (exceto se estiver editando)
    const existingCoupon = coupons.find(c => 
      c.code.toUpperCase() === formData.code.toUpperCase() && 
      c.id !== editingCoupon?.id
    );
    
    if (existingCoupon) {
      toast({
        title: "Erro",
        description: "Já existe um cupom com este código",
        variant: "destructive"
      });
      return;
    }

    const couponData: Coupon = {
      id: editingCoupon?.id || Date.now().toString(),
      code: formData.code.toUpperCase(),
      type: formData.type,
      value: formData.value,
      description: formData.description,
      isActive: formData.isActive,
      expiresAt: formData.expiresAt ? new Date(formData.expiresAt) : undefined,
      minOrderValue: formData.minOrderValue,
      maxDiscount: formData.maxDiscount,
      usageLimit: formData.usageLimit,
      usedCount: editingCoupon?.usedCount || 0
    };

    if (editingCoupon) {
      setCoupons(prev => prev.map(c => c.id === editingCoupon.id ? couponData : c));
      toast({
        title: "Cupom atualizado",
        description: `Cupom ${couponData.code} foi atualizado com sucesso`
      });
    } else {
      setCoupons(prev => [...prev, couponData]);
      toast({
        title: "Cupom criado",
        description: `Cupom ${couponData.code} foi criado com sucesso`
      });
    }

    setIsDialogOpen(false);
    setEditingCoupon(null);
    setFormData(initialFormData);
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      description: coupon.description,
      isActive: coupon.isActive,
      expiresAt: coupon.expiresAt ? coupon.expiresAt.toISOString().split('T')[0] : '',
      minOrderValue: coupon.minOrderValue || 0,
      maxDiscount: coupon.maxDiscount,
      usageLimit: coupon.usageLimit || undefined
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setCoupons(prev => prev.filter(c => c.id !== id));
    toast({
      title: "Cupom excluído",
      description: "O cupom foi removido com sucesso"
    });
  };

  const handleToggleStatus = (id: string) => {
    setCoupons(prev => prev.map(c => 
      c.id === id ? { ...c, isActive: !c.isActive } : c
    ));
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Código copiado",
      description: `Código ${code} copiado para a área de transferência`
    });
  };

  const exportCoupons = () => {
    const csvContent = [
      ['Código', 'Tipo', 'Valor', 'Descrição', 'Status', 'Expira em', 'Valor Mínimo', 'Desconto Máximo', 'Limite de Uso', 'Usado'],
      ...coupons.map(c => [
        c.code,
        c.type,
        c.value.toString(),
        c.description,
        c.isActive ? 'Ativo' : 'Inativo',
        c.expiresAt ? c.expiresAt.toLocaleDateString() : '',
        c.minOrderValue?.toString() || '',
        c.maxDiscount?.toString() || '',
        c.usageLimit?.toString() || 'Ilimitado',
        c.usedCount.toString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cupons.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatCouponValue = (coupon: Coupon) => {
    switch (coupon.type) {
      case 'percentage':
        return `${coupon.value}%`;
      case 'fixed':
        return `R$ ${coupon.value.toFixed(2)}`;
      case 'freeShipping':
        return 'Frete Grátis';
      default:
        return coupon.value.toString();
    }
  };

  const getCouponStatus = (coupon: Coupon) => {
    const now = new Date();
    const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < now;
    
    if (isExpired) return { label: 'Expirado', variant: 'destructive' as const, icon: AlertTriangle };
    if (!coupon.isActive) return { label: 'Inativo', variant: 'secondary' as const, icon: Clock };
    return { label: 'Ativo', variant: 'default' as const, icon: CheckCircle };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Gift className="w-6 h-6" />
            Gestão de Cupons
          </h1>
          <p className="text-gray-600">
            Gerencie cupons de desconto e promoções
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportCoupons} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingCoupon(null);
                setFormData(initialFormData);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Cupom
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingCoupon ? 'Editar Cupom' : 'Novo Cupom'}
                </DialogTitle>
                <DialogDescription>
                  {editingCoupon ? 'Edite as informações do cupom' : 'Crie um novo cupom de desconto'}
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="code">Código do Cupom *</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => handleInputChange('code', e.target.value.toUpperCase())}
                      placeholder="Ex: DESCONTO10"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Tipo de Desconto</Label>
                    <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Porcentagem</SelectItem>
                        <SelectItem value="fixed">Valor Fixo</SelectItem>
                        <SelectItem value="freeShipping">Frete Grátis</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="value">
                      {formData.type === 'percentage' ? 'Porcentagem (%)' : 
                       formData.type === 'fixed' ? 'Valor (R$)' : 'Valor (0 para frete grátis)'}
                    </Label>
                    <Input
                      id="value"
                      type="number"
                      value={formData.value}
                      onChange={(e) => handleInputChange('value', parseFloat(e.target.value) || 0)}
                      min="0"
                      step={formData.type === 'percentage' ? '1' : '0.01'}
                      disabled={formData.type === 'freeShipping'}
                    />
                  </div>
                  <div>
                    <Label htmlFor="minOrderValue">Valor Mínimo do Pedido (R$)</Label>
                    <Input
                      id="minOrderValue"
                      type="number"
                      value={formData.minOrderValue}
                      onChange={(e) => handleInputChange('minOrderValue', parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Descrição do cupom"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxDiscount">Desconto Máximo (R$)</Label>
                    <Input
                      id="maxDiscount"
                      type="number"
                      value={formData.maxDiscount || ''}
                      onChange={(e) => handleInputChange('maxDiscount', e.target.value ? parseFloat(e.target.value) : undefined)}
                      min="0"
                      step="0.01"
                      placeholder="Opcional"
                    />
                  </div>
                  <div>
                    <Label htmlFor="usageLimit">Limite de Uso</Label>
                    <Input
                      id="usageLimit"
                      type="number"
                      value={formData.usageLimit || ''}
                      onChange={(e) => handleInputChange('usageLimit', e.target.value ? parseInt(e.target.value) : undefined)}
                      min="1"
                      placeholder="Ilimitado"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiresAt">Data de Expiração</Label>
                    <Input
                      id="expiresAt"
                      type="date"
                      value={formData.expiresAt}
                      onChange={(e) => handleInputChange('expiresAt', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center space-x-2 pt-6">
                    <Switch
                      id="isActive"
                      checked={formData.isActive}
                      onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                    />
                    <Label htmlFor="isActive">Cupom ativo</Label>
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {editingCoupon ? 'Atualizar' : 'Criar'} Cupom
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cupons Ativos</p>
                <p className="text-2xl font-bold">{stats.active}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cupons Expirados</p>
                <p className="text-2xl font-bold">{stats.expired}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total de Usos</p>
                <p className="text-2xl font-bold">{stats.totalUsage.toLocaleString()}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Média de Uso</p>
                <p className="text-2xl font-bold">{Math.round(stats.avgUsage)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar cupons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="active">Ativos</SelectItem>
                <SelectItem value="inactive">Inativos</SelectItem>
                <SelectItem value="expired">Expirados</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Coupons Table */}
      <Card>
        <CardHeader>
          <CardTitle>Cupons ({filteredCoupons.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expira em</TableHead>
                <TableHead>Uso</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCoupons.map((coupon) => {
                const status = getCouponStatus(coupon);
                const StatusIcon = status.icon;
                const usagePercentage = coupon.usageLimit 
                  ? (coupon.usedCount / coupon.usageLimit) * 100 
                  : 0;

                return (
                  <TableRow key={coupon.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                          {coupon.code}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyCode(coupon.code)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {coupon.type === 'percentage' && <Percent className="h-4 w-4" />}
                        {coupon.type === 'fixed' && <DollarSign className="h-4 w-4" />}
                        {coupon.type === 'freeShipping' && <Gift className="h-4 w-4" />}
                        <span className="capitalize">
                          {coupon.type === 'percentage' ? 'Porcentagem' :
                           coupon.type === 'fixed' ? 'Valor Fixo' : 'Frete Grátis'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCouponValue(coupon)}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {coupon.description}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant} className="flex items-center gap-1 w-fit">
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {coupon.expiresAt ? (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {coupon.expiresAt.toLocaleDateString()}
                        </div>
                      ) : (
                        <span className="text-gray-500">Sem expiração</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm">
                          {coupon.usedCount} / {coupon.usageLimit || '∞'}
                        </div>
                        {coupon.usageLimit && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={cn(
                                "h-2 rounded-full",
                                usagePercentage >= 90 ? "bg-red-500" :
                                usagePercentage >= 70 ? "bg-yellow-500" : "bg-green-500"
                              )}
                              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Switch
                          checked={coupon.isActive}
                          onCheckedChange={() => handleToggleStatus(coupon.id)}
                          size="sm"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(coupon)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(coupon.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}