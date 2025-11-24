import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface AdminRouteProps {
  children: ReactNode;
}

export const AdminRoute = ({ children }: AdminRouteProps) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Mostrar loading enquanto verifica autenticação
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  // Se não está logado, redireciona para login admin
  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Se não é admin, redireciona para login admin com mensagem
  if (user.role !== 'admin') {
    return <Navigate to="/admin/login" state={{ 
      from: location, 
      error: 'Acesso negado. Você precisa de permissões de administrador.' 
    }} replace />;
  }

  return <>{children}</>;
};