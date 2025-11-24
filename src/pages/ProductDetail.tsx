import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, ShoppingBag, Truck, Shield, ChevronLeft, Plus, Minus } from 'lucide-react';
import { getProductBySlug, getFeaturedProducts } from '@/data/products';
import { ProductCard } from '@/components/product/ProductCard';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useDocumentMeta } from '@/hooks/use-document-meta';

const ProductDetail = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { user, addToWishlist, removeFromWishlist } = useAuth();
  const product = getProductBySlug(slug || '');
  const relatedProducts = getFeaturedProducts().filter(p => p.id !== product?.id).slice(0, 4);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState(0);
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);

  // Resetar estados quando o produto mudar
  useEffect(() => {
    setSelectedSize('');
    setSelectedColor('');
    setQuantity(1);
    setMainImage(0);
  }, [slug, product?.id]);

  // Verificar se o produto está na wishlist
  const isInWishlist = product ? (user?.preferences?.wishlist?.includes(product.id) || false) : false;

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Produto não encontrado</h1>
          <Button asChild>
            <Link to="/catalogo">Voltar ao Catálogo</Link>
          </Button>
        </div>
      </div>
    );
  }

  // SEO dinâmico por produto
  useDocumentMeta({
    title: `UauFashion - ${product.name}`,
    description: product.description ?? 'Moda gospel plus size com elegância e conforto.',
    image: product.images?.[0] ?? '/og-image.png',
    url: `/produto/${product.slug}`,
  });

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast({
        title: "Selecione um tamanho",
        description: "Por favor, escolha o tamanho desejado.",
        variant: "destructive",
      });
      return;
    }
    if (!selectedColor) {
      toast({
        title: "Selecione uma cor",
        description: "Por favor, escolha a cor desejada.",
        variant: "destructive",
      });
      return;
    }

    // Verificar se a quantidade não excede o estoque disponível
    if (quantity > product.stock) {
      toast({
        title: "Quantidade indisponível",
        description: `Apenas ${product.stock} unidades disponíveis em estoque.`,
        variant: "destructive",
      });
      return;
    }

    addToCart(product, quantity, selectedSize, selectedColor);
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast({
        title: "Faça login",
        description: "Você precisa estar logado para adicionar produtos aos favoritos.",
        variant: "destructive",
      });
      return;
    }

    if (!product) return;

    setIsAddingToWishlist(true);
    
    try {
      if (isInWishlist) {
        await removeFromWishlist(product.id);
      } else {
        await addToWishlist(product.id);
      }
    } catch (error) {
      console.error('Erro ao atualizar wishlist:', error);
    } finally {
      setIsAddingToWishlist(false);
    }
  };

  const discount = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-8">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link to="/catalogo" className="hover:text-primary">Catálogo</Link>
          <span>/</span>
          <Link to={`/catalogo?categoria=${product.category.slug}`} className="hover:text-primary">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-[3/4] rounded-lg overflow-hidden bg-secondary">
              <img
                src={product.images[mainImage]}
                alt={product.name}
                width={800}
                height={1067}
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setMainImage(index)}
                    className={cn(
                      "aspect-square rounded-md overflow-hidden border-2 transition-all",
                      mainImage === index ? "border-primary" : "border-transparent"
                    )}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      width={200}
                      height={200}
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Badges */}
            <div className="flex gap-2">
              {product.new && <Badge className="bg-accent text-accent-foreground">Novo</Badge>}
              {product.bestseller && <Badge className="bg-primary text-primary-foreground">Mais Vendido</Badge>}
              {discount > 0 && <Badge className="bg-destructive text-destructive-foreground">-{discount}%</Badge>}
            </div>

            {/* Title and Category */}
            <div>
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
              <p className="text-muted-foreground">{product.category.name}</p>
            </div>

            {/* Price */}
            <div className="space-y-1">
              {product.originalPrice && (
                <p className="text-lg text-muted-foreground line-through">
                  De: R$ {product.originalPrice.toFixed(2)}
                </p>
              )}
              <p className="text-3xl font-bold text-primary">
                R$ {product.price.toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground">
                ou 6x de R$ {(product.price / 6).toFixed(2)} sem juros
              </p>
            </div>

            {/* Description */}
            <p className="text-muted-foreground">{product.description}</p>

            {/* Size Selection */}
            <div>
              <label className="text-sm font-medium mb-2 block">Tamanho</label>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size.size}
                    onClick={() => size.available && setSelectedSize(size.size)}
                    disabled={!size.available}
                    className={cn(
                      "py-2 px-3 rounded-md border text-sm font-medium transition-all",
                      selectedSize === size.size
                        ? "bg-primary text-primary-foreground border-primary"
                        : size.available
                        ? "bg-background border-input hover:border-primary"
                        : "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
                    )}
                  >
                    {size.size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selection */}
            <div>
              <label className="text-sm font-medium mb-2 block">Cor</label>
              <div className="flex gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => color.available && setSelectedColor(color.name)}
                    disabled={!color.available}
                    className={cn(
                      "relative w-10 h-10 rounded-full border-2 transition-all",
                      selectedColor === color.name
                        ? "border-primary scale-110"
                        : "border-transparent",
                      !color.available && "opacity-50 cursor-not-allowed"
                    )}
                    title={color.name}
                  >
                    <span
                      className="absolute inset-1 rounded-full"
                      style={{ backgroundColor: color.hex }}
                    />
                    {!color.available && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-8 h-0.5 bg-muted-foreground rotate-45" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {selectedColor && (
                <p className="text-sm text-muted-foreground mt-1">Selecionado: {selectedColor}</p>
              )}
            </div>

            {/* Quantity */}
            <div>
              <label className="text-sm font-medium mb-2 block">Quantidade</label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground ml-2">
                  {product.stock} disponíveis
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button 
                size="lg" 
                className="flex-1 bg-gradient-primary hover:opacity-90"
                onClick={handleAddToCart}
              >
                <ShoppingBag className="mr-2 h-5 w-5" />
                Adicionar ao Carrinho
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                onClick={handleWishlistToggle}
                disabled={isAddingToWishlist}
                className={cn(
                  "transition-colors",
                  isInWishlist && "border-red-500 bg-red-50 hover:bg-red-100"
                )}
              >
                <Heart 
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isInWishlist ? "fill-red-500 text-red-500" : "text-muted-foreground hover:text-red-500"
                  )} 
                />
              </Button>
            </div>

            {/* Shipping Info */}
            <div className="space-y-3 pt-6 border-t">
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Frete Grátis</p>
                  <p className="text-xs text-muted-foreground">Para compras acima de R$ 299</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Garantia de Troca</p>
                  <p className="text-xs text-muted-foreground">Em até 30 dias após a compra</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <Tabs defaultValue="details" className="mb-16">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Detalhes</TabsTrigger>
            <TabsTrigger value="measurements">Medidas</TabsTrigger>
            <TabsTrigger value="care">Cuidados</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-4">
            <h3 className="font-semibold">Sobre o Produto</h3>
            <p className="text-muted-foreground">{product.description}</p>
            {product.fabric && (
              <div>
                <span className="font-medium">Tecido: </span>
                <span className="text-muted-foreground">{product.fabric}</span>
              </div>
            )}
          </TabsContent>
          <TabsContent value="measurements" className="space-y-4">
            <h3 className="font-semibold">Tabela de Medidas</h3>
            {product.measurements && (
              <p className="text-muted-foreground">{product.measurements}</p>
            )}
            <p className="text-sm text-muted-foreground">
              * As medidas podem variar em até 2cm para mais ou para menos.
            </p>
          </TabsContent>
          <TabsContent value="care" className="space-y-4">
            <h3 className="font-semibold">Instruções de Cuidado</h3>
            {product.care && (
              <p className="text-muted-foreground">{product.care}</p>
            )}
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>Não usar alvejante</li>
              <li>Secar à sombra</li>
              <li>Passar em temperatura baixa</li>
            </ul>
          </TabsContent>
        </Tabs>

        {/* Related Products */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Você também pode gostar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductDetail;
