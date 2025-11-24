import { Outlet, Navigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Sidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { useIsMobile } from "@/hooks/use-mobile";
import { useDocumentMeta } from "@/hooks/use-document-meta";

export function AdminLayout() {
  const { user, isAuthenticated } = useAuth();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Garantir noindex/nofollow para rotas do painel
  useDocumentMeta({ robots: "noindex, nofollow", url: "/admin" });
  
  // Verificar se o usuário está autenticado e é um administrador
  if (!isAuthenticated || user?.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        isMobile={isMobile}
      />
      <div className="flex flex-col flex-1 overflow-hidden">
        <AdminHeader 
          onMenuClick={() => setSidebarOpen(true)}
          isMobile={isMobile}
        />
        <main className="flex-1 overflow-y-auto p-2 sm:p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
