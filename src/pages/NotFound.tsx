import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, Search, ShoppingBag } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-card">
      <div className="text-center max-w-md mx-auto px-4">
        <div className="mb-8">
          <img 
            src="/christian-bolt-VW5VjskNXZ8-unsplash.jpg"
            alt="Página não encontrada"
            className="w-64 h-48 object-cover rounded-lg mx-auto mb-6 opacity-80"
          />
        </div>
        
        <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-4">Página não encontrada</h2>
        <p className="text-muted-foreground mb-8">
          Ops! A página que você está procurando não existe ou foi movida.
        </p>
        
        <div className="space-y-3">
          <Button asChild className="w-full">
            <Link to="/">
              <Home className="h-4 w-4 mr-2" />
              Voltar ao início
            </Link>
          </Button>
          
          <Button variant="outline" asChild className="w-full">
            <Link to="/catalogo">
              <ShoppingBag className="h-4 w-4 mr-2" />
              Ver catálogo
            </Link>
          </Button>
          
          <Button variant="ghost" asChild className="w-full">
            <Link to="/contato">
              <Search className="h-4 w-4 mr-2" />
              Precisa de ajuda?
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
