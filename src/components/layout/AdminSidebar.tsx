import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Settings, 
  LogOut,
  ClipboardList,
  Gift,
  BarChart3,
  Truck,
  Archive,
  X
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
}

export function Sidebar({ isOpen, onClose, isMobile }: SidebarProps) {
  const location = useLocation();
  const { logout } = useAuth();
  const prefetchAdminChunk = (path: string) => {
    const key = path.replace('/admin/', '');
    switch (key) {
      case 'dashboard': import('@/pages/admin/Dashboard'); break;
      case 'produtos': import('@/pages/admin/Produtos'); break;
      case 'pedidos': import('@/pages/admin/Pedidos'); break;
      case 'gestao-pedidos': import('@/pages/admin/OrderManagement'); break;
      case 'clientes': import('@/pages/admin/Clientes'); break;
      case 'cupons': import('@/pages/admin/Cupons'); break;
      case 'relatorios': import('@/pages/admin/Relatorios'); break;
      case 'frete': import('@/pages/admin/Frete'); break;
      case 'estoque': import('@/pages/admin/Estoque'); break;
      case 'config': import('@/pages/admin/Config'); break;
      default: break;
    }
  };
  
  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin/dashboard" },
    { icon: Package, label: "Produtos", path: "/admin/produtos" },
    { icon: ShoppingCart, label: "Pedidos", path: "/admin/pedidos" },
    { icon: ClipboardList, label: "Gestão de Pedidos", path: "/admin/gestao-pedidos" },
    { icon: Users, label: "Clientes", path: "/admin/clientes" },
    { icon: Gift, label: "Cupons", path: "/admin/cupons" },
    { icon: BarChart3, label: "Relatórios", path: "/admin/relatorios" },
    { icon: Truck, label: "Frete", path: "/admin/frete" },
    { icon: Archive, label: "Estoque", path: "/admin/estoque" },
    { icon: Settings, label: "Configurações", path: "/admin/config" },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">PlusGospel Admin</h1>
          {isMobile && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  onClick={isMobile ? onClose : undefined}
                  onMouseEnter={() => prefetchAdminChunk(item.path)}
                  className={cn(
                    "flex items-center p-2 rounded-md transition-colors",
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "hover:bg-gray-100"
                  )}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t">
        <button
          onClick={logout}
          className="flex items-center p-2 w-full text-left rounded-md hover:bg-gray-100"
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent side="left" className="w-64 p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className="w-64 bg-white shadow-md">
      <SidebarContent />
    </div>
  );
}
