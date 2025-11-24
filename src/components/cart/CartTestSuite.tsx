import React, { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { useAbandonedCart } from '@/lib/abandonedCart';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Play, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface TestResult {
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  message?: string;
}

export const CartTestSuite: React.FC = () => {
  const {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    setShippingAddress,
    calculateShippingOptions,
    selectShippingOption,
    applyCoupon,
    removeCoupon,
    cartSummary,
    shippingOptions,
    selectedShipping,
    appliedCoupon,
    getDeliveryEstimate,
    setUserEmail,
  } = useCart();

  const { getStatistics } = useAbandonedCart();
  
  const [tests, setTests] = useState<TestResult[]>([
    { name: 'Adicionar item ao carrinho', status: 'pending' },
    { name: 'Atualizar quantidade do item', status: 'pending' },
    { name: 'Definir endereço de entrega', status: 'pending' },
    { name: 'Calcular opções de frete', status: 'pending' },
    { name: 'Selecionar opção de frete', status: 'pending' },
    { name: 'Aplicar cupom de desconto', status: 'pending' },
    { name: 'Calcular estimativa de entrega', status: 'pending' },
    { name: 'Configurar email para carrinho abandonado', status: 'pending' },
    { name: 'Remover item do carrinho', status: 'pending' },
    { name: 'Limpar carrinho', status: 'pending' },
  ]);

  const [isRunning, setIsRunning] = useState(false);

  const updateTestStatus = (index: number, status: TestResult['status'], message?: string) => {
    setTests(prev => prev.map((test, i) => 
      i === index ? { ...test, status, message } : test
    ));
  };

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const runTests = async () => {
    setIsRunning(true);
    
    try {
      // Limpar carrinho antes de começar
      clearCart();
      
      // Teste 1: Adicionar item ao carrinho
      updateTestStatus(0, 'running');
      await delay(500);
      try {
        await addToCart('1', 2);
        if (items.length > 0) {
          updateTestStatus(0, 'passed', `Item adicionado: ${items.length} item(s) no carrinho`);
        } else {
          updateTestStatus(0, 'failed', 'Falha ao adicionar item');
        }
      } catch (error) {
        updateTestStatus(0, 'failed', `Erro: ${error}`);
      }

      // Teste 2: Atualizar quantidade
      updateTestStatus(1, 'running');
      await delay(500);
      try {
        updateQuantity('1', 3);
        const item = items.find(i => i.id === '1');
        if (item && item.quantity === 3) {
          updateTestStatus(1, 'passed', `Quantidade atualizada para ${item.quantity}`);
        } else {
          updateTestStatus(1, 'failed', 'Falha ao atualizar quantidade');
        }
      } catch (error) {
        updateTestStatus(1, 'failed', `Erro: ${error}`);
      }

      // Teste 3: Definir endereço de entrega
      updateTestStatus(2, 'running');
      await delay(500);
      try {
        await setShippingAddress({
          zipCode: '01310-100',
          street: 'Av. Paulista, 1000',
          city: 'São Paulo',
          state: 'SP',
          country: 'Brasil'
        });
        updateTestStatus(2, 'passed', 'Endereço definido com sucesso');
      } catch (error) {
        updateTestStatus(2, 'failed', `Erro: ${error}`);
      }

      // Teste 4: Calcular opções de frete
      updateTestStatus(3, 'running');
      await delay(1000);
      try {
        if (shippingOptions.length > 0) {
          updateTestStatus(3, 'passed', `${shippingOptions.length} opções de frete calculadas`);
        } else {
          updateTestStatus(3, 'failed', 'Nenhuma opção de frete encontrada');
        }
      } catch (error) {
        updateTestStatus(3, 'failed', `Erro: ${error}`);
      }

      // Teste 5: Selecionar opção de frete
      updateTestStatus(4, 'running');
      await delay(500);
      try {
        if (shippingOptions.length > 0) {
          selectShippingOption(shippingOptions[0].id);
          if (selectedShipping) {
            updateTestStatus(4, 'passed', `Frete selecionado: ${selectedShipping.name}`);
          } else {
            updateTestStatus(4, 'failed', 'Falha ao selecionar frete');
          }
        } else {
          updateTestStatus(4, 'failed', 'Nenhuma opção de frete disponível');
        }
      } catch (error) {
        updateTestStatus(4, 'failed', `Erro: ${error}`);
      }

      // Teste 6: Aplicar cupom de desconto
      updateTestStatus(5, 'running');
      await delay(500);
      try {
        await applyCoupon('DESCONTO10');
        if (appliedCoupon) {
          updateTestStatus(5, 'passed', `Cupom aplicado: ${appliedCoupon.code} (${appliedCoupon.discount}% off)`);
        } else {
          updateTestStatus(5, 'failed', 'Falha ao aplicar cupom');
        }
      } catch (error) {
        updateTestStatus(5, 'failed', `Erro: ${error}`);
      }

      // Teste 7: Calcular estimativa de entrega
      updateTestStatus(6, 'running');
      await delay(500);
      try {
        if (selectedShipping) {
          const estimate = getDeliveryEstimate(selectedShipping.type, '01310-100');
          updateTestStatus(6, 'passed', `Estimativa: ${estimate}`);
        } else {
          updateTestStatus(6, 'failed', 'Nenhum frete selecionado para calcular estimativa');
        }
      } catch (error) {
        updateTestStatus(6, 'failed', `Erro: ${error}`);
      }

      // Teste 8: Configurar email para carrinho abandonado
      updateTestStatus(7, 'running');
      await delay(500);
      try {
        setUserEmail('teste@exemplo.com');
        updateTestStatus(7, 'passed', 'Email configurado para carrinho abandonado');
      } catch (error) {
        updateTestStatus(7, 'failed', `Erro: ${error}`);
      }

      // Teste 9: Remover item do carrinho
      updateTestStatus(8, 'running');
      await delay(500);
      try {
        const initialCount = items.length;
        removeFromCart('1');
        if (items.length < initialCount) {
          updateTestStatus(8, 'passed', 'Item removido com sucesso');
        } else {
          updateTestStatus(8, 'failed', 'Falha ao remover item');
        }
      } catch (error) {
        updateTestStatus(8, 'failed', `Erro: ${error}`);
      }

      // Teste 10: Limpar carrinho
      updateTestStatus(9, 'running');
      await delay(500);
      try {
        clearCart();
        if (items.length === 0) {
          updateTestStatus(9, 'passed', 'Carrinho limpo com sucesso');
        } else {
          updateTestStatus(9, 'failed', 'Falha ao limpar carrinho');
        }
      } catch (error) {
        updateTestStatus(9, 'failed', `Erro: ${error}`);
      }

      toast.success('Testes concluídos!');
    } catch (error) {
      toast.error('Erro durante os testes');
      console.error('Erro nos testes:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const resetTests = () => {
    setTests(prev => prev.map(test => ({ ...test, status: 'pending', message: undefined })));
    clearCart();
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'running':
        return <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'passed':
        return 'bg-green-50 border-green-200';
      case 'failed':
        return 'bg-red-50 border-red-200';
      case 'running':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const passedTests = tests.filter(t => t.status === 'passed').length;
  const failedTests = tests.filter(t => t.status === 'failed').length;
  const totalTests = tests.length;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Suite de Testes do Carrinho Avançado
        </h1>
        <p className="text-gray-600">
          Teste todas as funcionalidades implementadas do sistema de carrinho
        </p>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{totalTests}</div>
          <div className="text-sm text-gray-600">Total de Testes</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{passedTests}</div>
          <div className="text-sm text-green-700">Aprovados</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{failedTests}</div>
          <div className="text-sm text-red-700">Falharam</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0}%
          </div>
          <div className="text-sm text-blue-700">Taxa de Sucesso</div>
        </div>
      </div>

      {/* Controles */}
      <div className="flex gap-4 justify-center">
        <Button
          onClick={runTests}
          disabled={isRunning}
          className="flex items-center gap-2"
        >
          <Play className="w-4 h-4" />
          {isRunning ? 'Executando Testes...' : 'Executar Testes'}
        </Button>
        <Button
          onClick={resetTests}
          variant="outline"
          disabled={isRunning}
          className="flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Resetar Testes
        </Button>
      </div>

      {/* Lista de Testes */}
      <div className="space-y-3">
        {tests.map((test, index) => (
          <div
            key={index}
            className={`border rounded-lg p-4 transition-all duration-200 ${getStatusColor(test.status)}`}
          >
            <div className="flex items-center gap-3">
              {getStatusIcon(test.status)}
              <div className="flex-1">
                <div className="font-medium text-gray-900">{test.name}</div>
                {test.message && (
                  <div className="text-sm text-gray-600 mt-1">{test.message}</div>
                )}
              </div>
              <div className="text-sm text-gray-500">
                Teste {index + 1}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Resumo do Carrinho Atual */}
      <div className="bg-white border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Estado Atual do Carrinho</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <strong>Itens:</strong> {items.length}
          </div>
          <div>
            <strong>Total:</strong> R$ {cartSummary.total.toFixed(2)}
          </div>
          <div>
            <strong>Frete Selecionado:</strong> {selectedShipping?.name || 'Nenhum'}
          </div>
          <div>
            <strong>Cupom Aplicado:</strong> {appliedCoupon?.code || 'Nenhum'}
          </div>
        </div>
      </div>
    </div>
  );
};