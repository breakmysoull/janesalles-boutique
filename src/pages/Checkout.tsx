import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Separator } from '../components/ui/separator';
import { Badge } from '../components/ui/badge';
import { 
  ShoppingCart, 
  User, 
  MapPin, 
  CreditCard,
  Lock,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Truck
} from 'lucide-react';

// Payment Components
import { PaymentMethodSelector } from '../components/payment/PaymentMethodSelector';

// Contexts and Types
import { useCart } from '../contexts/CartContext';
import { useOrder } from '@/contexts/OrderContext';
import { PaymentMethod, CreditCard as CreditCardType, InstallmentOption } from '../types/payment';
import { Order, OrderItem, OrderStatus } from '../types/order';
import { cn } from '../lib/utils';

// Payment Redirect Service
import { PaymentRedirectManager } from '../lib/paymentRedirect';

interface CustomerData {
  name: string;
  email: string;
  phone: string;
  document: string;
  address: {
    zipCode: string;
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
  };
}

interface CheckoutStep {
  id: string;
  title: string;
  completed: boolean;
}

export default function Checkout() {
  const navigate = useNavigate();
  const { items, cartSummary, clearCart } = useCart();
  const { createOrder } = useOrder();
  
  // Checkout state
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('mercadopago');
  const [selectedInstallment, setSelectedInstallment] = useState<InstallmentOption | null>(null);
  const [customerData, setCustomerData] = useState<CustomerData>({
    name: '',
    email: '',
    phone: '',
    document: '',
    address: {
      zipCode: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
    },
  });
  
  // Payment state
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  
  // Form validation
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Checkout steps
  const steps: CheckoutStep[] = [
    { id: 'customer', title: 'Dados Pessoais', completed: false },
    { id: 'address', title: 'Endereço', completed: false },
    { id: 'payment', title: 'Pagamento', completed: false },
    { id: 'confirmation', title: 'Confirmação', completed: false },
  ];

  // Calculate totals
  const subtotal = cartSummary.subtotal;
  const shippingCost = cartSummary.shipping;
  const finalTotal = cartSummary.total;

  // Generate order ID
  const orderId = `PG${Date.now().toString().slice(-8)}`;

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0 && !paymentCompleted) {
      navigate('/cart');
    }
  }, [items, navigate, paymentCompleted]);

  // Validate customer data
  const validateCustomerData = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!customerData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!customerData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(customerData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!customerData.phone.trim()) {
      newErrors.phone = 'Telefone é obrigatório';
    }

    if (!customerData.document.trim()) {
      newErrors.document = 'CPF é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate address data
  const validateAddressData = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!customerData.address.zipCode.trim()) {
      newErrors.zipCode = 'CEP é obrigatório';
    }

    if (!customerData.address.street.trim()) {
      newErrors.street = 'Rua é obrigatória';
    }

    if (!customerData.address.number.trim()) {
      newErrors.number = 'Número é obrigatório';
    }

    if (!customerData.address.neighborhood.trim()) {
      newErrors.neighborhood = 'Bairro é obrigatório';
    }

    if (!customerData.address.city.trim()) {
      newErrors.city = 'Cidade é obrigatória';
    }

    if (!customerData.address.state.trim()) {
      newErrors.state = 'Estado é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle step navigation
  const nextStep = () => {
    if (currentStep === 0 && !validateCustomerData()) return;
    if (currentStep === 1 && !validateAddressData()) return;
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Handle input changes
  const handleInputChange = (field: string, value: string) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setCustomerData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof CustomerData] as any),
          [child]: value,
        },
      }));
    } else {
      setCustomerData(prev => ({
        ...prev,
        [field]: value,
      }));
    }

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Process payment
  const processPayment = async () => {
    setIsProcessing(true);
    setErrors({});

    try {
      // Create order data first
      const orderItems: OrderItem[] = items.map(item => ({
        id: `${item.product.id}-${item.selectedSize}`,
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images[0] || '',
        size: item.selectedSize,
        color: item.selectedColor || 'Padrão',
        quantity: item.quantity,
        price: item.product.price,
      }));

      const orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'> = {
        customerId: 'guest',
        customerEmail: customerData.email,
        customerName: customerData.name,
        customerPhone: customerData.phone,
        status: 'pending' as OrderStatus,
        items: orderItems,
        subtotal: subtotal,
        shippingCost: shippingCost,
        tax: 0,
        discount: 0,
        total: finalTotal,
        totalAmount: finalTotal,
        currency: 'BRL',
        shippingAddress: {
          street: customerData.address.street,
          number: customerData.address.number,
          complement: customerData.address.complement,
          neighborhood: customerData.address.neighborhood,
          city: customerData.address.city,
          state: customerData.address.state,
          zipCode: customerData.address.zipCode,
          country: 'Brasil',
        },
        shipping: {
          method: 'standard',
          cost: shippingCost,
          estimatedDays: 7,
        },
        payment: {
          method: 'Mercado Pago',
          status: 'pending',
          transactionId: `TXN-${Date.now()}`,
          amount: finalTotal,
          installments: 1,
        },
      };

      // Create the order
      const createdOrder = await createOrder(orderData);
      
      // Prepare payment data for Mercado Pago redirect
      const paymentOrderData = {
        orderId: createdOrder.orderNumber,
        amount: finalTotal,
        currency: 'BRL',
        description: `Pedido ${createdOrder.orderNumber} - Plus Gospel Boutique`,
        customer: {
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone,
          document: customerData.document
        },
        shipping: {
          cost: shippingCost,
          address: {
            street: customerData.address.street,
            number: customerData.address.number,
            complement: customerData.address.complement,
            district: customerData.address.neighborhood,
            city: customerData.address.city,
            state: customerData.address.state,
            zipCode: customerData.address.zipCode,
            country: 'Brasil'
          }
        },
        installments: 1,
        metadata: {
          orderId: createdOrder.orderNumber,
          customerId: 'guest',
          additionalInfo: `Compra realizada em ${new Date().toLocaleDateString()}`
        }
      };

      // Create redirect URL for Mercado Pago
      const redirectUrl = await PaymentRedirectManager.createRedirectUrl('mercadopago', paymentOrderData);
      
      // Clear cart before redirect
      clearCart();
      
      // Redirect to Mercado Pago
      window.location.href = redirectUrl;
      
    } catch (error) {
      console.error('Erro no processamento do pagamento:', error);
      setErrors({ payment: 'Erro ao processar pagamento. Tente novamente.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentConfirmed = () => {
    setPaymentCompleted(true);
    setCurrentStep(3);
  };

  // Format currency
  const formatCurrency = (value: number): string => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  // Format document (CPF)
  const formatDocument = (value: string): string => {
    const cleanValue = value.replace(/\D/g, '');
    return cleanValue.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  // Format phone
  const formatPhone = (value: string): string => {
    const cleanValue = value.replace(/\D/g, '');
    return cleanValue.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  };

  // Format ZIP code
  const formatZipCode = (value: string): string => {
    const cleanValue = value.replace(/\D/g, '');
    return cleanValue.replace(/(\d{5})(\d{3})/, '$1-$2');
  };

  if (paymentCompleted && currentStep === 3) {
    return (
      <div className="min-h-screen bg-muted/30 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CheckCircle className="h-16 w-16 text-green-500 mb-6" />
              <h1 className="text-2xl font-bold mb-4">Pedido Confirmado!</h1>
              <p className="text-muted-foreground text-center mb-6">
                Seu pedido #{orderId} foi processado com sucesso.
                Você receberá um email com os detalhes em breve.
              </p>
              <div className="flex space-x-4">
                <Button onClick={() => navigate('/')}>
                  Continuar Comprando
                </Button>
                <Button variant="outline" onClick={() => navigate('/orders')}>
                  Ver Pedidos
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Button variant="ghost" onClick={() => navigate('/cart')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar ao Carrinho
          </Button>
          <h1 className="text-2xl font-bold">Finalizar Pedido</h1>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex items-center space-x-2",
                  index <= currentStep ? "text-primary" : "text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                    index < currentStep
                      ? "bg-primary text-primary-foreground"
                      : index === currentStep
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {index < currentStep ? <CheckCircle className="h-4 w-4" /> : index + 1}
                </div>
                <span className="text-sm font-medium">{step.title}</span>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "w-12 h-0.5 mx-4",
                      index < currentStep ? "bg-primary" : "bg-muted"
                    )}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Customer Data */}
            {currentStep === 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Dados Pessoais</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome Completo *</Label>
                      <Input
                        id="name"
                        value={customerData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className={errors.name ? 'border-red-500' : ''}
                      />
                      {errors.name && (
                        <p className="text-red-500 text-sm">{errors.name}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={errors.email ? 'border-red-500' : ''}
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm">{errors.email}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefone *</Label>
                      <Input
                        id="phone"
                        value={customerData.phone}
                        onChange={(e) => handleInputChange('phone', formatPhone(e.target.value))}
                        placeholder="(11) 99999-9999"
                        className={errors.phone ? 'border-red-500' : ''}
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-sm">{errors.phone}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="document">CPF *</Label>
                      <Input
                        id="document"
                        value={customerData.document}
                        onChange={(e) => handleInputChange('document', formatDocument(e.target.value))}
                        placeholder="000.000.000-00"
                        className={errors.document ? 'border-red-500' : ''}
                      />
                      {errors.document && (
                        <p className="text-red-500 text-sm">{errors.document}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={nextStep}>
                      Continuar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 2: Address */}
            {currentStep === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5" />
                    <span>Endereço de Entrega</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="zipCode">CEP *</Label>
                      <Input
                        id="zipCode"
                        value={customerData.address.zipCode}
                        onChange={(e) => handleInputChange('address.zipCode', formatZipCode(e.target.value))}
                        placeholder="00000-000"
                        className={errors.zipCode ? 'border-red-500' : ''}
                      />
                      {errors.zipCode && (
                        <p className="text-red-500 text-sm">{errors.zipCode}</p>
                      )}
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <Label htmlFor="street">Rua *</Label>
                      <Input
                        id="street"
                        value={customerData.address.street}
                        onChange={(e) => handleInputChange('address.street', e.target.value)}
                        className={errors.street ? 'border-red-500' : ''}
                      />
                      {errors.street && (
                        <p className="text-red-500 text-sm">{errors.street}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="number">Número *</Label>
                      <Input
                        id="number"
                        value={customerData.address.number}
                        onChange={(e) => handleInputChange('address.number', e.target.value)}
                        className={errors.number ? 'border-red-500' : ''}
                      />
                      {errors.number && (
                        <p className="text-red-500 text-sm">{errors.number}</p>
                      )}
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <Label htmlFor="complement">Complemento</Label>
                      <Input
                        id="complement"
                        value={customerData.address.complement}
                        onChange={(e) => handleInputChange('address.complement', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="neighborhood">Bairro *</Label>
                      <Input
                        id="neighborhood"
                        value={customerData.address.neighborhood}
                        onChange={(e) => handleInputChange('address.neighborhood', e.target.value)}
                        className={errors.neighborhood ? 'border-red-500' : ''}
                      />
                      {errors.neighborhood && (
                        <p className="text-red-500 text-sm">{errors.neighborhood}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">Cidade *</Label>
                      <Input
                        id="city"
                        value={customerData.address.city}
                        onChange={(e) => handleInputChange('address.city', e.target.value)}
                        className={errors.city ? 'border-red-500' : ''}
                      />
                      {errors.city && (
                        <p className="text-red-500 text-sm">{errors.city}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="state">Estado *</Label>
                      <Input
                        id="state"
                        value={customerData.address.state}
                        onChange={(e) => handleInputChange('address.state', e.target.value)}
                        placeholder="SP"
                        className={errors.state ? 'border-red-500' : ''}
                      />
                      {errors.state && (
                        <p className="text-red-500 text-sm">{errors.state}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button variant="outline" onClick={prevStep}>
                      Voltar
                    </Button>
                    <Button onClick={nextStep}>
                      Continuar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Payment */}
             {currentStep === 2 && (
               <div className="space-y-6">
                 {/* Payment Method Selection */}
                 <PaymentMethodSelector
                   selectedMethod={selectedPaymentMethod}
                   onMethodChange={setSelectedPaymentMethod}
                 />

                 {/* Navigation Buttons */}
                 <div className="flex justify-between">
                   <Button variant="outline" onClick={prevStep}>
                     Voltar
                   </Button>
                   
                   <Button
                     onClick={processPayment}
                     disabled={isProcessing}
                     className="min-w-[200px]"
                   >
                     {isProcessing ? (
                       <>
                         <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                         Redirecionando para Mercado Pago...
                       </>
                     ) : (
                       <>
                         <Lock className="h-4 w-4 mr-2" />
                         Finalizar com Mercado Pago
                       </>
                     )}
                   </Button>
                 </div>
               </div>
             )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <ShoppingCart className="h-5 w-5" />
                  <span>Resumo do Pedido</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={`${item.product.id}-${item.selectedSize}`} className="flex items-center space-x-3">
                      <img
                        src={item.product.images[0] || ''}
                        alt={item.product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h4 className="text-sm font-medium">{item.product.name}</h4>
                        <p className="text-xs text-muted-foreground">
                          Tamanho: {item.selectedSize} | Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-medium">
                        {formatCurrency(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  
                  {shippingCost > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center space-x-1">
                        <Truck className="h-3 w-3" />
                        <span>Frete:</span>
                      </span>
                      <span>{formatCurrency(shippingCost)}</span>
                    </div>
                  )}

                  <Separator />

                  <div className="flex justify-between font-bold">
                    <span>Total:</span>
                    <span className="text-primary">{formatCurrency(finalTotal)}</span>
                  </div>
                </div>

                {/* Selected Payment Info */}
                {selectedInstallment && (
                  <div className="bg-muted/50 p-3 rounded-lg">
                    <div className="text-sm">
                      <div className="font-medium mb-1">Forma de Pagamento:</div>
                      <div className="text-muted-foreground">
                        {selectedInstallment.number === 1
                          ? 'À vista'
                          : `${selectedInstallment.number}x de ${formatCurrency(selectedInstallment.amount)}`
                        }
                      </div>
                      {!selectedInstallment.interestFree && (
                        <div className="text-xs text-orange-600 mt-1">
                          Total com juros: {formatCurrency(selectedInstallment.totalAmount)}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Security Badge */}
                <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 text-green-800 text-sm">
                    <Lock className="h-4 w-4" />
                    <span className="font-medium">Compra 100% Segura</span>
                  </div>
                  <p className="text-xs text-green-700 mt-1">
                    Seus dados estão protegidos com criptografia SSL
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}