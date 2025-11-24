import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingBag, Heart } from 'lucide-react';
import { Product } from '@/types/product';
import { cn } from '@/lib/utils';
import { useWishlist } from '@/hooks/use-wishlist';
import { useScrollToTop } from '@/hooks/use-scroll-to-top';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const scrollToTop = useScrollToTop();
  const isWishlisted = isInWishlist(product.id);
  
  const discount = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      if (isWishlisted) {
        await removeFromWishlist(product.id);
        toast.success('Produto removido da lista de desejos');
      } else {
        await addToWishlist(product.id);
        toast.success('Produto adicionado à lista de desejos');
      }
    } catch (error) {
      console.error('Erro ao atualizar wishlist:', error);
      toast.error('Erro ao atualizar lista de desejos');
    }
  };

  return (
    <div className={cn("group relative bg-card rounded-lg overflow-hidden shadow-card hover:shadow-lg transition-all duration-300", className)}>
      {/* Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {product.new && (
          <Badge className="bg-accent text-accent-foreground">Novo</Badge>
        )}
        {product.bestseller && (
          <Badge className="bg-primary text-primary-foreground">Mais Vendido</Badge>
        )}
        {discount > 0 && (
          <Badge className="bg-destructive text-destructive-foreground">-{discount}%</Badge>
        )}
      </div>

      {/* Wishlist Button */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "absolute top-2 right-2 z-10 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200",
          isWishlisted && "opacity-100"
        )}
        onClick={handleWishlistToggle}
      >
        <Heart 
          className={cn(
            "h-4 w-4 transition-colors",
            isWishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground hover:text-red-500"
          )} 
        />
      </Button>

      {/* Product Image */}
      <Link 
        to={`/produto/${product.slug}`} 
        className="block aspect-[3/4] overflow-hidden"
        onClick={scrollToTop}
        onMouseEnter={() => {
          // Pré-carregar chunk de ProductDetail ao passar o mouse
          import('@/pages/ProductDetail');
        }}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          width={800}
          height={1067}
          loading="lazy"
          decoding="async"
          fetchpriority="low"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Product Info */}
      <div className="p-4">
        <Link to={`/produto/${product.slug}`} onClick={scrollToTop}>
          <h3 className="font-semibold text-sm mb-1 line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-xs text-muted-foreground mb-2 line-clamp-1">
          {product.category.name}
        </p>

        {/* Sizes Available */}
        <div className="flex flex-wrap gap-1 mb-3">
          {product.sizes.slice(0, 4).map((size) => (
            <span
              key={size.size}
              className={cn(
                "text-xs px-2 py-1 rounded-md",
                size.available 
                  ? "bg-secondary text-secondary-foreground" 
                  : "bg-muted text-muted-foreground line-through"
              )}
            >
              {size.size}
            </span>
          ))}
          {product.sizes.length > 4 && (
            <span className="text-xs px-2 py-1 text-muted-foreground">
              +{product.sizes.length - 4}
            </span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <div>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through mr-2">
                R$ {product.originalPrice.toFixed(2)}
              </span>
            )}
            <span className="text-lg font-bold text-primary">
              R$ {product.price.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Quick Add Button */}
        <Button 
          size="sm" 
          className="w-full bg-gradient-primary hover:opacity-90"
          asChild
        >
          <Link to={`/produto/${product.slug}`} onClick={scrollToTop} onMouseEnter={() => import('@/pages/ProductDetail')}>
            <ShoppingBag className="h-4 w-4 mr-2" />
            Comprar
          </Link>
        </Button>
      </div>
    </div>
  );
}
