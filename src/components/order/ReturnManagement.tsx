import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search,
  Filter,
  Eye,
  Check,
  X,
  Clock,
  Package,
  RefreshCw,
  Download,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RotateCcw
} from 'lucide-react';
import { ReturnRequest, ReturnStatus, ReturnAttachment } from '@/types/order';
import { useOrder } from '@/contexts/OrderContext';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface ReturnManagementProps {
  className?: string;
}

interface ReturnFilters {
  status: ReturnStatus | 'all';
  dateRange: 'all' | 'today' | 'week' | 'month';
  searchTerm: string;
}

const RETURN_STATUS_CONFIG = {
  requested: {
    label: 'Solicitado',
    color: 'bg-yellow-100 text-yellow-800',
    icon: Clock,
  },
  approved: {
    label: 'Aprovado',
    color: 'bg-green-100 text-green-800',
    icon: CheckCircle,
  },
  rejected: {
    label: 'Rejeitado',
    color: 'bg-red-100 text-red-800',
    icon: XCircle,
  },
  processing: {
    label: 'Processando',
    color: 'bg-blue-100 text-blue-800',
    icon: RefreshCw,
  },
  completed: {
    label: 'Concluído',
    color: 'bg-green-100 text-green-800',
    icon: Check,
  },
  cancelled: {
    label: 'Cancelado',
    color: 'bg-gray-100 text-gray-800',
    icon: X,
  },
};

export const ReturnManagement: React.FC<ReturnManagementProps> = ({
  className,
}) => {
  const { returns, updateReturnRequest, isLoading } = useOrder();
  const [filters, setFilters] = useState<ReturnFilters>({
    status: 'all',
    dateRange: 'all',
    searchTerm: '',
  });
  const [selectedReturn, setSelectedReturn] = useState<ReturnRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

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

  const filteredReturns = useMemo(() => {
    return returns.filter(returnRequest => {
      // Status filter
      if (filters.status !== 'all' && returnRequest.status !== filters.status) {
        return false;
      }

      // Date range filter
      if (filters.dateRange !== 'all') {
        const now = new Date();
        const returnDate = returnRequest.createdAt;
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
          default:
            cutoffDate = new Date(0);
        }

        if (returnDate < cutoffDate) {
          return false;
        }
      }

      // Search filter
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        return (
          returnRequest.orderNumber.toLowerCase().includes(searchLower) ||
          returnRequest.customerName.toLowerCase().includes(searchLower) ||
          returnRequest.customerEmail.toLowerCase().includes(searchLower) ||
          returnRequest.id.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }, [returns, filters]);

  const returnStats = useMemo(() => {
    const stats = {
      total: returns.length,
      requested: 0,
      approved: 0,
      rejected: 0,
      processing: 0,
      completed: 0,
      totalValue: 0,
    };

    returns.forEach(returnRequest => {
      stats[returnRequest.status]++;
      stats.totalValue += returnRequest.totalAmount;
    });

    return stats;
  }, [returns]);

  const handleStatusUpdate = async (returnId: string, newStatus: ReturnStatus) => {
    try {
      await updateReturnRequest(returnId, {
        status: newStatus,
        adminNotes: adminNotes.trim() || undefined,
        processedAt: new Date(),
      });

      toast({
        title: 'Status atualizado',
        description: `Solicitação de devolução ${RETURN_STATUS_CONFIG[newStatus].label.toLowerCase()}.`,
      });

      setAdminNotes('');
      setSelectedReturn(null);
    } catch (error) {
      toast({
        title: 'Erro ao atualizar status',
        description: 'Não foi possível atualizar o status da solicitação.',
        variant: 'destructive',
      });
    }
  };

  const exportReturns = () => {
    const csvContent = [
      ['ID', 'Pedido', 'Cliente', 'Status', 'Valor', 'Data', 'Motivo'].join(','),
      ...filteredReturns.map(returnRequest => [
        returnRequest.id,
        returnRequest.orderNumber,
        returnRequest.customerName,
        RETURN_STATUS_CONFIG[returnRequest.status].label,
        returnRequest.totalAmount.toFixed(2),
        formatDate(returnRequest.createdAt),
        returnRequest.reason,
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devolucoes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ReturnStatusBadge: React.FC<{ status: ReturnStatus }> = ({ status }) => {
    const config = RETURN_STATUS_CONFIG[status];
    const Icon = config.icon;
    
    return (
      <Badge className={cn('flex items-center gap-1', config.color)}>
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <RotateCcw className="w-6 h-6" />
            Gestão de Devoluções
          </h1>
          <p className="text-gray-600">
            Gerencie solicitações de devolução e reembolsos
          </p>
        </div>
        <Button onClick={exportReturns} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total de Solicitações</p>
                <p className="text-2xl font-bold">{returnStats.total}</p>
              </div>
              <Package className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pendentes</p>
                <p className="text-2xl font-bold text-yellow-600">{returnStats.requested}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Aprovadas</p>
                <p className="text-2xl font-bold text-green-600">{returnStats.approved}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Valor Total</p>
                <p className="text-2xl font-bold">{formatCurrency(returnStats.totalValue)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Buscar por pedido, cliente ou ID..."
                  value={filters.searchTerm}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select
              value={filters.status}
              onValueChange={(value) => setFilters(prev => ({ ...prev, status: value as ReturnStatus | 'all' }))}
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                <SelectItem value="requested">Solicitado</SelectItem>
                <SelectItem value="approved">Aprovado</SelectItem>
                <SelectItem value="rejected">Rejeitado</SelectItem>
                <SelectItem value="processing">Processando</SelectItem>
                <SelectItem value="completed">Concluído</SelectItem>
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
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Returns List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Solicitações de Devolução ({filteredReturns.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredReturns.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600">Nenhuma solicitação encontrada</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReturns.map((returnRequest) => (
                <div key={returnRequest.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">#{returnRequest.id.slice(-8)}</h3>
                        <ReturnStatusBadge status={returnRequest.status} />
                      </div>
                      <p className="text-sm text-gray-600">
                        Pedido #{returnRequest.orderNumber}
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatDate(returnRequest.createdAt)}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(returnRequest.totalAmount)}</p>
                      <p className="text-sm text-gray-600">
                        {returnRequest.items.length} {returnRequest.items.length === 1 ? 'item' : 'itens'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-medium mb-2">Cliente</h4>
                      <div className="space-y-1 text-sm">
                        <p className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          {returnRequest.customerEmail}
                        </p>
                        {returnRequest.customerPhone && (
                          <p className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            {returnRequest.customerPhone}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Motivo</h4>
                      <p className="text-sm text-gray-600">{returnRequest.reason}</p>
                      {returnRequest.description && (
                        <p className="text-sm text-gray-600 mt-1">
                          "{returnRequest.description}"
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedReturn(returnRequest)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Ver Detalhes
                    </Button>
                    
                    {returnRequest.status === 'requested' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusUpdate(returnRequest.id, 'rejected')}
                          disabled={isLoading}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Rejeitar
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(returnRequest.id, 'approved')}
                          disabled={isLoading}
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Aprovar
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Return Details Modal */}
      {selectedReturn && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  Detalhes da Devolução #{selectedReturn.id.slice(-8)}
                  <ReturnStatusBadge status={selectedReturn.status} />
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedReturn(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Customer Info */}
              <div>
                <h3 className="font-semibold mb-3">Informações do Cliente</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Nome</Label>
                    <p className="text-sm">{selectedReturn.customerName}</p>
                  </div>
                  <div>
                    <Label>Email</Label>
                    <p className="text-sm">{selectedReturn.customerEmail}</p>
                  </div>
                  {selectedReturn.customerPhone && (
                    <div>
                      <Label>Telefone</Label>
                      <p className="text-sm">{selectedReturn.customerPhone}</p>
                    </div>
                  )}
                  <div>
                    <Label>Método de Reembolso</Label>
                    <p className="text-sm">
                      {selectedReturn.refundMethod === 'original' && 'Método original'}
                      {selectedReturn.refundMethod === 'store_credit' && 'Crédito na loja'}
                      {selectedReturn.refundMethod === 'exchange' && 'Troca'}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Items */}
              <div>
                <h3 className="font-semibold mb-3">Itens para Devolução</h3>
                <div className="space-y-3">
                  {selectedReturn.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 p-3 border rounded">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium">{item.name}</h4>
                        <p className="text-sm text-gray-600">
                          {item.size} • {item.color}
                        </p>
                        <p className="text-sm">
                          Quantidade: {item.returnQuantity} de {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {formatCurrency(item.originalPrice * item.returnQuantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Reason and Description */}
              <div>
                <h3 className="font-semibold mb-3">Motivo da Devolução</h3>
                <div className="space-y-2">
                  <div>
                    <Label>Motivo</Label>
                    <p className="text-sm">{selectedReturn.reason}</p>
                  </div>
                  <div>
                    <Label>Descrição</Label>
                    <p className="text-sm">{selectedReturn.description}</p>
                  </div>
                </div>
              </div>

              {/* Attachments */}
              {selectedReturn.attachments && selectedReturn.attachments.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold mb-3">Anexos</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {selectedReturn.attachments.map((attachment, index) => (
                        <div key={index} className="border rounded p-2">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            <span className="text-sm truncate">{attachment.filename}</span>
                          </div>
                          <p className="text-xs text-gray-500">
                            {(attachment.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Admin Notes */}
              {selectedReturn.status === 'requested' && (
                <>
                  <Separator />
                  <div>
                    <Label htmlFor="adminNotes">Notas Administrativas</Label>
                    <Textarea
                      id="adminNotes"
                      placeholder="Adicione observações sobre esta solicitação..."
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      rows={3}
                    />
                  </div>
                </>
              )}

              {/* Actions */}
              <div className="flex justify-between pt-4 border-t">
                <div className="text-lg font-semibold">
                  Total: {formatCurrency(selectedReturn.totalAmount)}
                </div>
                
                {selectedReturn.status === 'requested' && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleStatusUpdate(selectedReturn.id, 'rejected')}
                      disabled={isLoading}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Rejeitar
                    </Button>
                    <Button
                      onClick={() => handleStatusUpdate(selectedReturn.id, 'approved')}
                      disabled={isLoading}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Aprovar
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ReturnManagement;