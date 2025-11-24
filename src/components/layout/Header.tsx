import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Menu, Search, User, MessageCircle, Package, Heart, History } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import { CartDropdown } from '@/components/cart/CartDropdown';
import { SearchDropdown } from '@/components/ui/search-dropdown';
import { useAuth } from '@/contexts/AuthContext';
import { useWishlist } from '@/hooks/use-wishlist';
import { useScrollToTop } from '@/hooks/use-scroll-to-top';
import { useSearch } from '@/hooks/use-search';

export function Header() {
  const { isAuthenticated } = useAuth();
  const { getWishlistCount } = useWishlist();
  const scrollToTop = useScrollToTop();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const wishlistCount = getWishlistCount();
  
  // Hook de busca
  const {
    query,
    searchResults,
    isOpen,
    selectedIndex,
    handleInputChange,
    handleKeyDown,
    selectResult,
    setIsOpen
  } = useSearch();

  const categories = [
    { name: 'Vestidos', href: '/catalogo?categoria=vestidos' },
    { name: 'Saias', href: '/catalogo?categoria=saias' },
    { name: 'Blusas', href: '/catalogo?categoria=blusas' },
    { name: 'Conjuntos', href: '/catalogo?categoria=conjuntos' },
    { name: 'Calças', href: '/catalogo?categoria=calcas' },
    { name: 'Acessórios', href: '/catalogo?categoria=acessorios' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background border-b">
      {/* Top Bar */}
      <div className="bg-gradient-primary text-primary-foreground py-2">
        <div className="container mx-auto px-4 text-center text-sm">
          <p className="font-medium">Frete Grátis em compras acima de R$ 299 | Parcele em até 6x sem juros</p>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" aria-label="Abrir menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <SheetTitle className="text-lg font-bold mb-4">Menu</SheetTitle>
              <nav className="space-y-4">
                {categories.map((category) => (
                  <Link
                    key={category.name}
                    to={category.href}
                    className="block text-foreground hover:text-primary transition-colors py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {category.name}
                  </Link>
                ))}
                
                {/* Order Links for Mobile */}
                <div className="border-t pt-4 mt-4">
                  <Link
                    to="/faq"
                    className="flex items-center gap-2 text-foreground hover:text-primary transition-colors py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Perguntas Frequentes
                  </Link>
                  <Link
                    to="/rastreamento"
                    className="flex items-center gap-2 text-foreground hover:text-primary transition-colors py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Package className="h-4 w-4" />
                    Rastrear Pedido
                  </Link>
                  {isAuthenticated && (
                    <Link
                      to="/historico-pedidos"
                      className="flex items-center gap-2 text-foreground hover:text-primary transition-colors py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <History className="h-4 w-4" />
                      Meus Pedidos
                    </Link>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link to="/" className="flex items-center">
            {/* Mobile: somente logo escrita */}
            <img
              src="/logo/logoescrita.png"
              alt="UauFashion"
              className="w-auto block lg:hidden"
              style={{ height: '48px' }}
            />
            {/* Desktop: logo principal */}
            <img
              src="/logo/logoprincipal.png"
              alt="UauFashion"
              className="w-auto hidden lg:block"
              style={{ height: '78px' }}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={category.href}
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                onMouseEnter={() => import('@/pages/Catalogo')}
              >
                {category.name}
              </Link>
            ))}
            <Link
              to="/faq"
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              FAQ
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* Search Mobile */}
            <div className="lg:hidden">
              <Sheet open={searchOpen} onOpenChange={setSearchOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Abrir busca">
                    <Search className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="top" className="h-auto">
                  <SheetTitle className="mb-4">Buscar Produtos</SheetTitle>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      type="search"
                      placeholder="Buscar produtos..."
                      className="pl-10 w-full"
                      aria-label="Buscar produtos"
                      role="searchbox"
                      value={query}
                      onChange={(e) => handleInputChange(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen(query.length >= 2);
                      }}
                      onBlur={() => setIsOpen(false)}
                    />
                    <SearchDropdown
                      results={searchResults}
                      isOpen={isOpen}
                      selectedIndex={selectedIndex}
                      onSelect={selectResult}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Search Desktop */}
            <div className="hidden lg:block relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="search"
                placeholder="Buscar produtos..."
                className="pl-10 w-full"
                aria-label="Buscar produtos"
                role="searchbox"
                value={query}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(query.length >= 2);
                }}
                onBlur={() => setIsOpen(false)}
              />
              <SearchDropdown
                results={searchResults}
                isOpen={isOpen}
                selectedIndex={selectedIndex}
                onSelect={selectResult}
              />
            </div>

            {/* Wishlist */}
            <Button variant="ghost" size="icon" className="hidden sm:flex" asChild aria-label="Lista de desejos">
              <Link
                to="/conta?tab=wishlist"
                aria-label="Abrir lista de desejos"
                onMouseEnter={() => import('@/pages/Conta')}
              >
                <Heart className="h-5 w-5" />
              </Link>
            </Button>

            {/* Order Tracking - Desktop */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hidden lg:flex" aria-label="Abrir menu de pedidos" aria-haspopup="menu">
                  <Package className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link to="/rastreamento" className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Rastrear Pedido
                  </Link>
                </DropdownMenuItem>
                {isAuthenticated && (
                  <DropdownMenuItem asChild>
                    <Link to="/historico-pedidos" className="flex items-center gap-2">
                      <History className="h-4 w-4" />
                      Meus Pedidos
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Account */}
            <Button variant="ghost" size="icon" asChild aria-label="Abrir conta ou login">
              <Link
                to={isAuthenticated ? "/conta" : "/login"}
                aria-label={isAuthenticated ? "Ir para Minha Conta" : "Ir para Login"}
                onMouseEnter={() => (isAuthenticated ? import('@/pages/Conta') : import('@/pages/Login'))}
              >
                <User className="h-5 w-5" />
              </Link>
            </Button>

            {/* Cart */}
            <CartDropdown />
          </div>
        </div>
      </div>
    </header>
  );
}
