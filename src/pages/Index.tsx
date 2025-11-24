import { HeroBanner } from '@/components/home/HeroBanner';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/button';
import { getFeaturedProducts, getBestSellerProducts, getNewProducts } from '@/data/products';
import { Link } from 'react-router-dom';
import { ChevronRight, Truck, Shield, CreditCard, Heart } from 'lucide-react';
import { useDocumentMeta } from '@/hooks/use-document-meta';

const Index = () => {
  const featuredProducts = getFeaturedProducts();
  const bestSellers = getBestSellerProducts();
  const newProducts = getNewProducts();

  useDocumentMeta({
    title: 'UauFashion - Moda Evangélica em Tamanhos Especiais',
    description: 'Descubra novidades, destaques e os mais vendidos em moda gospel plus size. Elegância e conforto do 44 ao 60+.',
    image: '/priscilla-du-preez-JGyRJlk3idE-unsplash.jpg',
    url: '/',
  });

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <HeroBanner />

      {/* Trust Section */}
      <section className="py-8 bg-secondary/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex flex-col items-center text-center p-4">
              <Truck className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-semibold text-sm">Frete Grátis</h3>
              <p className="text-xs text-muted-foreground">Compras acima de R$ 299</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <Shield className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-semibold text-sm">Compra Segura</h3>
              <p className="text-xs text-muted-foreground">100% protegida</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <CreditCard className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-semibold text-sm">Parcele em até 6x</h3>
              <p className="text-xs text-muted-foreground">Sem juros</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <Heart className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-semibold text-sm">Troca Garantida</h3>
              <p className="text-xs text-muted-foreground">Em até 30 dias</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Produtos em Destaque</h2>
              <p className="text-muted-foreground">Selecionados especialmente para você</p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/catalogo" onMouseEnter={() => import('@/pages/Catalogo')}>
                Ver Todos
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Category Banners */}
      <section className="py-16 bg-gradient-card">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-6">
            <Link 
              to="/catalogo?categoria=vestidos" 
              className="relative group overflow-hidden rounded-lg aspect-[16/9] lg:aspect-square"
            >
              <img
                src="/laura-oliveira-_-HxQdADOdQ-unsplash.jpg"
                alt="Vestidos"
                loading="lazy"
                decoding="async"
                fetchpriority="low"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent flex items-end p-6">
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Vestidos</h3>
                  <p className="text-sm text-foreground/80">Para todas as ocasiões</p>
                </div>
              </div>
            </Link>

            <Link 
              to="/catalogo?categoria=saias" 
              className="relative group overflow-hidden rounded-lg aspect-[16/9] lg:aspect-square"
            >
              <img
                src="/crew-EMWgB-BTyh0-unsplash.jpg"
                alt="Saias"
                loading="lazy"
                decoding="async"
                fetchpriority="low"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent flex items-end p-6">
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Saias</h3>
                  <p className="text-sm text-foreground/80">Elegância e conforto</p>
                </div>
              </div>
            </Link>

            <Link 
              to="/catalogo?categoria=blusas" 
              className="relative group overflow-hidden rounded-lg aspect-[16/9] lg:aspect-square"
            >
              <img
                src="/christian-bolt-VW5VjskNXZ8-unsplash.jpg"
                alt="Blusas"
                loading="lazy"
                decoding="async"
                fetchpriority="low"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent flex items-end p-6">
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Blusas</h3>
                  <p className="text-sm text-foreground/80">Estilo versátil</p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Mais Vendidos</h2>
              <p className="text-muted-foreground">Os favoritos das nossas clientes</p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/catalogo?bestseller=true" onMouseEnter={() => import('@/pages/Catalogo')}>
                Ver Todos
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {bestSellers.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16 bg-gradient-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Novidades</h2>
              <p className="text-muted-foreground">Acabaram de chegar</p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/catalogo?new=true" onMouseEnter={() => import('@/pages/Catalogo')}>
                Ver Todos
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {newProducts.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-16 bg-gradient-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Receba Ofertas Exclusivas</h2>
          <p className="mb-8 max-w-2xl mx-auto">
            Cadastre-se em nossa newsletter e receba 10% de desconto na primeira compra!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Seu melhor e-mail"
              className="flex-1 px-4 py-2 rounded-md bg-background/10 backdrop-blur-sm border border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary-foreground/50"
            />
            <Button size="lg" variant="secondary">
              Cadastrar
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
