import React, { useState, useEffect } from 'react';
import { useAbandonedCart } from '@/lib/abandonedCart';
import { ShoppingCart, TrendingUp, Mail, DollarSign, Users, Clock } from 'lucide-react';

interface CartAnalyticsProps {
  className?: string;
}

export const CartAnalytics: React.FC<CartAnalyticsProps> = ({ className = '' }) => {
  const { getStatistics, cleanupOldCarts } = useAbandonedCart();
  const [stats, setStats] = useState({
    totalAbandoned: 0,
    totalRecovered: 0,
    recoveryRate: 0,
    totalValue: 0,
    recoveredValue: 0,
  });

  useEffect(() => {
    // Limpar carrinhos antigos e atualizar estatísticas
    cleanupOldCarts();
    setStats(getStatistics());

    // Atualizar estatísticas a cada 30 segundos
    const interval = setInterval(() => {
      setStats(getStatistics());
    }, 30000);

    return () => clearInterval(interval);
  }, [getStatistics, cleanupOldCarts]);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  const cards = [
    {
      title: 'Carrinhos Abandonados',
      value: stats.totalAbandoned.toString(),
      icon: ShoppingCart,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
    },
    {
      title: 'Carrinhos Recuperados',
      value: stats.totalRecovered.toString(),
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
    },
    {
      title: 'Taxa de Recuperação',
      value: formatPercentage(stats.recoveryRate),
      icon: Mail,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
    },
    {
      title: 'Valor Total Abandonado',
      value: formatCurrency(stats.totalValue),
      icon: DollarSign,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
    },
    {
      title: 'Valor Recuperado',
      value: formatCurrency(stats.recoveredValue),
      icon: DollarSign,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
    },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Analytics do Carrinho</h2>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="w-4 h-4" />
          <span>Atualizado em tempo real</span>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className={`border rounded-lg p-4 ${card.bgColor} ${card.borderColor}`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                <p className="text-sm text-gray-600">{card.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumo Detalhado */}
      <div className="bg-white border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo Detalhado</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Performance */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-700 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Performance de Recuperação
            </h4>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Taxa de Abandono:</span>
                <span className="font-medium">
                  {stats.totalAbandoned > 0 ? '100%' : '0%'}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Taxa de Recuperação:</span>
                <span className={`font-medium ${stats.recoveryRate > 20 ? 'text-green-600' : stats.recoveryRate > 10 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {formatPercentage(stats.recoveryRate)}
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    stats.recoveryRate > 20 ? 'bg-green-500' : 
                    stats.recoveryRate > 10 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(stats.recoveryRate, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Valores */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-700 flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Impacto Financeiro
            </h4>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Valor Médio por Carrinho:</span>
                <span className="font-medium">
                  {formatCurrency(stats.totalAbandoned > 0 ? stats.totalValue / stats.totalAbandoned : 0)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Valor Perdido:</span>
                <span className="font-medium text-red-600">
                  {formatCurrency(stats.totalValue - stats.recoveredValue)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Valor Recuperado:</span>
                <span className="font-medium text-green-600">
                  {formatCurrency(stats.recoveredValue)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recomendações */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">💡 Recomendações</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            {stats.recoveryRate < 10 && (
              <li>• Taxa de recuperação baixa. Considere melhorar os emails de lembrete.</li>
            )}
            {stats.totalAbandoned > 10 && stats.recoveryRate < 20 && (
              <li>• Muitos carrinhos abandonados. Revise o processo de checkout.</li>
            )}
            {stats.totalValue > 1000 && stats.recoveredValue < stats.totalValue * 0.3 && (
              <li>• Alto valor em carrinhos abandonados. Implemente cupons de desconto mais atrativos.</li>
            )}
            {stats.totalAbandoned === 0 && (
              <li>• Excelente! Nenhum carrinho abandonado no momento.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};