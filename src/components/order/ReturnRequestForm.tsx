import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Upload, 
  X, 
  Package, 
  AlertCircle,
  CheckCircle,
  FileText,
  Camera,
  RotateCcw
} from 'lucide-react';
import { Order, ReturnRequest, ReturnItem, ReturnAttachment } from '@/types/order';
import { useOrder } from '@/contexts/OrderContext';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface ReturnRequestFormProps {
  order: Order;
  onSubmit?: (returnRequest: ReturnRequest) => void;
  onCancel?: () => void;
  className?: string;
}

interface ReturnFormData {
  items: ReturnItem[];
  reason: string;
  description: string;
  customerEmail: string;
  customerPhone: string;
  refundMethod: 'original' | 'store_credit' | 'exchange';
  attachments: File[];
}

const RETURN_REASONS = [
  { value: 'defective', label: 'Produto com defeito' },
  { value: 'wrong_item', label: 'Item errado enviado' },
  { value: 'not_as_described', label: 'Não conforme descrição' },
  { value: 'size_issue', label: 'Problema de tamanho' },
  { value: 'color_issue', label: 'Cor diferente do esperado' },
  { value: 'quality_issue', label: 'Problema de qualidade' },
  { value: 'damaged_shipping', label: 'Danificado no transporte' },
  { value: 'changed_mind', label: 'Mudei de ideia' },
  { value: 'other', label: 'Outro motivo' },
];

export const ReturnRequestForm: React.FC<ReturnRequestFormProps> = ({
  order,
  onSubmit,
  onCancel,
  className,
}) => {
  const { createReturnRequest, isLoading } = useOrder();
  const [formData, setFormData] = useState<ReturnFormData>({
    items: [],
    reason: '',
    description: '',
    customerEmail: order.customerEmail,
    customerPhone: '',
    refundMethod: 'original',
    attachments: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount);
  };

  const canReturnItem = (item: any) => {
    // Check if order is delivered and within return window (30 days)
    if (order.status !== 'delivered' || !order.deliveredAt) {
      return false;
    }
    
    const returnWindow = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds
    const timeSinceDelivery = new Date().getTime() - order.deliveredAt.getTime();
    
    return timeSinceDelivery <= returnWindow;
  };

  const handleItemToggle = (item: any, checked: boolean) => {
    if (checked) {
      const returnItem: ReturnItem = {
        id: `return_${item.id}_${Date.now()}`,
        orderItemId: item.id,
        productId: item.id,
        name: item.name,
        size: item.size,
        color: item.color,
        image: item.image,
        price: item.price, // Added missing price property
        originalPrice: item.price,
        quantity: item.quantity,
        returnQuantity: 1,
        reason: formData.reason,
        condition: 'new',
      };
      
      setFormData(prev => ({
        ...prev,
        items: [...prev.items, returnItem],
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        items: prev.items.filter(returnItem => returnItem.orderItemId !== item.id),
      }));
    }
  };

  const handleReturnQuantityChange = (itemId: string, quantity: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.orderItemId === itemId
          ? { ...item, returnQuantity: Math.min(quantity, item.quantity) }
          : item
      ),
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    
    const validFiles = files.filter(file => {
      if (file.size > maxSize) {
        toast({
          title: 'Arquivo muito grande',
          description: `${file.name} excede o limite de 5MB.`,
          variant: 'destructive',
        });
        return false;
      }
      
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: 'Tipo de arquivo não suportado',
          description: `${file.name} não é um tipo de arquivo válido.`,
          variant: 'destructive',
        });
        return false;
      }
      
      return true;
    });
    
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...validFiles].slice(0, 5), // Max 5 files
    }));
  };

  const removeAttachment = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (formData.items.length === 0) {
      newErrors.items = 'Selecione pelo menos um item para devolução';
    }
    
    if (!formData.reason) {
      newErrors.reason = 'Selecione o motivo da devolução';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Descreva o motivo da devolução';
    }
    
    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = 'Email é obrigatório';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const returnRequest: Omit<ReturnRequest, 'id' | 'createdAt' | 'updatedAt'> = {
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerId: order.customerId || '',
        customerName: order.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        items: formData.items,
        reason: formData.reason,
        description: formData.description,
        status: 'requested',
        refundMethod: formData.refundMethod,
        refundAmount: formData.items.reduce(
          (sum, item) => sum + (item.originalPrice * item.returnQuantity),
          0
        ),
        totalAmount: formData.items.reduce(
          (sum, item) => sum + (item.originalPrice * item.returnQuantity),
          0
        ),
        attachments: formData.attachments.map(file => ({
          filename: file.name,
          size: file.size,
          type: file.type,
          url: URL.createObjectURL(file), // In production, upload to cloud storage
        })) as ReturnAttachment[],
      };
      
      const createdReturn = await createReturnRequest(returnRequest);
      
      toast({
        title: 'Solicitação de devolução enviada',
        description: 'Sua solicitação foi recebida e será analisada em breve.',
      });
      
      onSubmit?.(createdReturn);
      
    } catch (error) {
      toast({
        title: 'Erro ao enviar solicitação',
        description: 'Não foi possível processar sua solicitação. Tente novamente.',
        variant: 'destructive',
      });
    }
  };

  const totalRefundAmount = formData.items.reduce(
    (sum, item) => sum + (item.originalPrice * item.returnQuantity),
    0
  );

  const returnableItems = order.items.filter(canReturnItem);

  if (returnableItems.length === 0) {
    return (
      <Card className={cn('w-full max-w-2xl mx-auto', className)}>
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
          <h3 className="text-lg font-semibold mb-2">
            Devolução não disponível
          </h3>
          <p className="text-gray-600 mb-4">
            Este pedido não está elegível para devolução. Devoluções são aceitas apenas 
            para pedidos entregues há menos de 30 dias.
          </p>
          <Button variant="outline" onClick={onCancel}>
            Voltar
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-6', className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <RotateCcw className="w-6 h-6" />
            Solicitação de Devolução
            <Badge variant="outline">Pedido #{order.orderNumber}</Badge>
          </CardTitle>
          <p className="text-sm text-gray-600">
            Selecione os itens que deseja devolver e preencha as informações necessárias.
          </p>
        </CardHeader>
      </Card>

      {/* Items Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Itens para Devolução
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {returnableItems.map((item) => {
            const isSelected = formData.items.some(returnItem => returnItem.orderItemId === item.id);
            const returnItem = formData.items.find(returnItem => returnItem.orderItemId === item.id);
            
            return (
              <div key={item.id} className="border rounded-lg p-4">
                <div className="flex items-start gap-4">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={(checked) => handleItemToggle(item, checked as boolean)}
                  />
                  
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  
                  <div className="flex-1">
                    <h4 className="font-medium">{item.name}</h4>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Tamanho: {item.size} • Cor: {item.color}</p>
                      <p>Preço: {formatCurrency(item.price)}</p>
                      <p>Quantidade original: {item.quantity}</p>
                    </div>
                    
                    {isSelected && returnItem && (
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`quantity-${item.id}`} className="text-sm">
                            Quantidade para devolução:
                          </Label>
                          <Input
                            id={`quantity-${item.id}`}
                            type="number"
                            min="1"
                            max={item.quantity}
                            value={returnItem.returnQuantity}
                            onChange={(e) => handleReturnQuantityChange(
                              item.id,
                              parseInt(e.target.value) || 1
                            )}
                            className="w-20"
                          />
                        </div>
                        <p className="text-sm font-medium">
                          Valor da devolução: {formatCurrency(item.price * returnItem.returnQuantity)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          
          {errors.items && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {errors.items}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Return Details */}
      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Devolução</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Motivo da Devolução *</Label>
            <Select
              value={formData.reason}
              onValueChange={(value) => setFormData(prev => ({ ...prev, reason: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o motivo" />
              </SelectTrigger>
              <SelectContent>
                {RETURN_REASONS.map((reason) => (
                  <SelectItem key={reason.value} value={reason.value}>
                    {reason.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.reason && (
              <p className="text-sm text-red-600">{errors.reason}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição Detalhada *</Label>
            <Textarea
              id="description"
              placeholder="Descreva o problema ou motivo da devolução..."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="refundMethod">Método de Reembolso</Label>
            <Select
              value={formData.refundMethod}
              onValueChange={(value) => setFormData(prev => ({ ...prev, refundMethod: value as any }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="original">Método de pagamento original</SelectItem>
                <SelectItem value="store_credit">Crédito na loja</SelectItem>
                <SelectItem value="exchange">Troca por outro produto</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informações de Contato</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customerEmail">Email *</Label>
              <Input
                id="customerEmail"
                type="email"
                value={formData.customerEmail}
                onChange={(e) => setFormData(prev => ({ ...prev, customerEmail: e.target.value }))}
              />
              {errors.customerEmail && (
                <p className="text-sm text-red-600">{errors.customerEmail}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="customerPhone">Telefone</Label>
              <Input
                id="customerPhone"
                type="tel"
                placeholder="(11) 99999-9999"
                value={formData.customerPhone}
                onChange={(e) => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attachments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Fotos e Documentos
          </CardTitle>
          <p className="text-sm text-gray-600">
            Adicione fotos dos produtos ou documentos que comprovem o problema (opcional).
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-600">
                Clique para adicionar arquivos ou arraste aqui
              </p>
              <p className="text-xs text-gray-500 mt-1">
                PNG, JPG, PDF até 5MB (máximo 5 arquivos)
              </p>
            </label>
          </div>

          {formData.attachments.length > 0 && (
            <div className="space-y-2">
              <Label>Arquivos Anexados</Label>
              <div className="space-y-2">
                {formData.attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      <span className="text-sm">{file.name}</span>
                      <span className="text-xs text-gray-500">
                        ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAttachment(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary */}
      {formData.items.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resumo da Devolução</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Itens selecionados:</span>
                <span>{formData.items.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Quantidade total:</span>
                <span>{formData.items.reduce((sum, item) => sum + item.returnQuantity, 0)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Valor total da devolução:</span>
                <span>{formatCurrency(totalRefundAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-4 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isLoading || formData.items.length === 0}
        >
          {isLoading ? 'Enviando...' : 'Enviar Solicitação'}
        </Button>
      </div>
    </form>
  );
};

export default ReturnRequestForm;