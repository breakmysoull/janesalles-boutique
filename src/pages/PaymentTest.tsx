import { useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { usePayment } from '@/contexts/PaymentContext';
import { PaymentMethodSelector } from '@/components/payment/PaymentMethodSelector';
import { CreditCardForm } from '@/components/payment/CreditCardForm';
import { PixPayment } from '@/components/payment/PixPayment';
import { BoletoPayment } from '@/components/payment/BoletoPayment';
import { InstallmentSelector } from '@/components/payment/InstallmentSelector';
import { 
  CreditCard, 
  Smartphone, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { PaymentMethod, PaymentGateway } from '@/types/payment';

const PaymentTest = () => {
  const {
    currentTransaction,
    paymentHistory,
    selectedMethod,
    selectedGateway,
    customer,
    creditCard,
    installments,
    installmentOptions,
    paymentSummary,
    isProcessing,
    error,
    lastPaymentResponse,
    setPaymentMethod,
    setGateway,
    setCustomer,
    setCreditCard,
    setInstallments,
    processPayment,
    checkPaymentStatus,
    clearPaymentData,
    calculateInstallmentOptions
  } = usePayment();

  const [testResults, setTestResults] = useState<Record<string, 'pending' | 'success' | 'error'>>({});
  const [isRunningTests, setIsRunningTests] = useState(false);

  // Dados de teste
  const testCustomer = {
    name: 'João Silva',
    email: 'joao.silva@email.com',
    phone: '(11) 99999-9999',
    document: '123.456.789-00'
  };

  const testCreditCard = {
    number: '4111111111111111',
    holderName: 'JOAO SILVA',
    expiryMonth: '12',
    expiryYear: '2025',
    cvv: '123'
  };

  const runTest = async (testName: string, testFn: () => Promise<void>) => {
    setTestResults(prev => ({ ...prev, [testName]: 'pending' }));
    try {
      await testFn();
      setTestResults(prev => ({ ...prev, [testName]: 'success' }));
    } catch (error) {
      console.error(`Teste ${testName} falhou:`, error);
      setTestResults(prev => ({ ...prev, [testName]: 'error' }));
    }
  };

  const runAllTests = async () => {
    setIsRunningTests(true);
    clearPaymentData();

    // Teste 1: Configurar dados do cliente
    await runTest('Configurar Cliente', async () => {
      setCustomer(testCustomer);
      if (!customer?.name) throw new Error('Dados do cliente não foram definidos');
    });

    // Teste 2: Selecionar método PIX
    await runTest('Método PIX', async () => {
      setPaymentMethod('pix');
      setGateway('mercado_pago');
      if (selectedMethod !== 'pix') throw new Error('Método PIX não foi selecionado');
    });

    // Teste 3: Processar pagamento PIX
    await runTest('Processar PIX', async () => {
      const paymentData = {
        orderId: 'test-order-1',
        amount: 100.00,
        currency: 'BRL',
        method: 'pix' as PaymentMethod,
        gateway: 'mercado_pago' as PaymentGateway,
        customer: testCustomer,
        installments: 1
      };
      const result = await processPayment(paymentData);
      if (result.status !== 'pending' && result.status !== 'approved') throw new Error('Pagamento PIX falhou');
    });

    // Teste 4: Selecionar método Cartão de Crédito
    await runTest('Método Cartão', async () => {
      setPaymentMethod('credit_card');
      setGateway('stripe');
      setCreditCard(testCreditCard);
      if (selectedMethod !== 'credit_card') throw new Error('Método cartão não foi selecionado');
    });

    // Teste 5: Calcular parcelamento
    await runTest('Calcular Parcelamento', async () => {
      const options = calculateInstallmentOptions(500.00, 'credit_card');
      if (options.length === 0) throw new Error('Opções de parcelamento não foram calculadas');
      setInstallments(3);
    });

    // Teste 6: Processar pagamento com cartão
    await runTest('Processar Cartão', async () => {
      const paymentData = {
        orderId: 'test-order-2',
        amount: 500.00,
        currency: 'BRL',
        method: 'credit_card' as PaymentMethod,
        gateway: 'stripe' as PaymentGateway,
        customer: testCustomer,
        creditCard: testCreditCard,
        installments: 3
      };
      const result = await processPayment(paymentData);
      if (result.status !== 'approved' && result.status !== 'pending') throw new Error('Pagamento com cartão falhou');
    });

    // Teste 7: Verificar status do pagamento
    await runTest('Verificar Status', async () => {
      if (currentTransaction?.gatewayTransactionId) {
        const status = await checkPaymentStatus(currentTransaction.gatewayTransactionId);
        if (!status) throw new Error('Não foi possível verificar o status');
      }
    });

    // Teste 8: Selecionar método Boleto
    await runTest('Método Boleto', async () => {
      setPaymentMethod('boleto');
      setPaymentGateway('pagseguro');
      if (paymentState.selectedMethod !== 'boleto') throw new Error('Método boleto não foi selecionado');
    });

    // Teste 9: Processar pagamento boleto
    await runTest('Processar Boleto', async () => {
      const result = await processPayment(250.00);
      if (!result.success) throw new Error('Pagamento boleto falhou');
    });

    setIsRunningTests(false);
  };

  const getStatusIcon = (status: 'pending' | 'success' | 'error' | undefined) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500 animate-pulse" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: 'pending' | 'success' | 'error' | undefined) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-green-500">Sucesso</Badge>;
      case 'error':
        return <Badge variant="destructive">Erro</Badge>;
      case 'pending':
        return <Badge variant="secondary">Executando...</Badge>;
      default:
        return <Badge variant="outline">Aguardando</Badge>;
    }
  };

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Teste do Sistema de Pagamentos</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Validação completa de todos os métodos de pagamento e funcionalidades
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Painel de Testes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Testes Automatizados
              </CardTitle>
              <CardDescription>
                Execute todos os testes para validar o sistema de pagamentos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={runAllTests} 
                disabled={isRunningTests}
                className="w-full"
                size="lg"
              >
                {isRunningTests ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Executando Testes...
                  </>
                ) : (
                  'Executar Todos os Testes'
                )}
              </Button>

              <Separator />

              <div className="space-y-3">
                {[
                  'Configurar Cliente',
                  'Método PIX',
                  'Processar PIX',
                  'Método Cartão',
                  'Calcular Parcelamento',
                  'Processar Cartão',
                  'Verificar Status',
                  'Método Boleto',
                  'Processar Boleto'
                ].map((testName) => (
                  <div key={testName} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(testResults[testName])}
                      <span className="font-medium">{testName}</span>
                    </div>
                    {getStatusBadge(testResults[testName])}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Estado Atual do Pagamento */}
          <Card>
            <CardHeader>
              <CardTitle>Estado Atual do Sistema</CardTitle>
              <CardDescription>
                Informações em tempo real do contexto de pagamento
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Método Selecionado:</strong>
                  <p className="text-muted-foreground">
                    {selectedMethod || 'Nenhum'}
                  </p>
                </div>
                <div>
                  <strong>Gateway:</strong>
                  <p className="text-muted-foreground">
                    {selectedGateway || 'Nenhum'}
                  </p>
                </div>
                <div>
                  <strong>Cliente:</strong>
                  <p className="text-muted-foreground">
                    {customer?.name || 'Não definido'}
                  </p>
                </div>
                <div>
                  <strong>Parcelas:</strong>
                  <p className="text-muted-foreground">
                    {installments || 'À vista'}
                  </p>
                </div>
                <div>
                  <strong>Status:</strong>
                  <p className="text-muted-foreground">
                    {isProcessing ? 'Processando' : 'Aguardando'}
                  </p>
                </div>
                <div>
                  <strong>Transação:</strong>
                  <p className="text-muted-foreground">
                    {currentTransaction?.id || 'Nenhuma'}
                  </p>
                </div>
              </div>

              {error && (
                <>
                  <Separator />
                  <div>
                    <strong className="text-red-500">Erro:</strong>
                    <div className="mt-2">
                      <div className="text-sm text-red-500 flex items-center gap-2">
                        <XCircle className="h-3 w-3" />
                        {error.message}
                      </div>
                    </div>
                  </div>
                </>
              )}

              <Separator />

              <Button 
                variant="outline" 
                onClick={clearPaymentData}
                className="w-full"
              >
                Limpar Dados
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Componentes de Pagamento para Teste Manual */}
        <Card>
          <CardHeader>
            <CardTitle>Teste Manual dos Componentes</CardTitle>
            <CardDescription>
              Teste individualmente cada componente de pagamento
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-3">Seletor de Método de Pagamento</h3>
              <PaymentMethodSelector />
            </div>

            {paymentState.selectedMethod === 'credit_card' && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Formulário de Cartão de Crédito</h3>
                <CreditCardForm />
                <div className="mt-4">
                  <InstallmentSelector totalAmount={500.00} />
                </div>
              </div>
            )}

            {paymentState.selectedMethod === 'pix' && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Pagamento PIX</h3>
                <PixPayment amount={100.00} />
              </div>
            )}

            {paymentState.selectedMethod === 'boleto' && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Pagamento Boleto</h3>
                <BoletoPayment amount={250.00} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
};

export default PaymentTest;