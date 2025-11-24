import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Eye, Heart, ShoppingCart, Star, Truck, Shield, RotateCcw } from "lucide-react";
import { Product } from "@/types/product";

interface ProductPreviewProps {
  product: Partial<Product>;
  trigger?: React.ReactNode;
}

export default function ProductPreview({ product, trigger }: ProductPreviewProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const calculateDiscount = () => {
    if (!product.originalPrice || !product.price) return 0;
    return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  };

  const getColorHex = (colorName: string): string => {
    const colorMap: Record<string, string> = {
      'Branco': '#FFFFFF',
      'Preto': '#000000',
      'Azul': '#3B82F6',
      'Rosa': '#EC4899',
      'Vermelho': '#EF4444',
      'Verde': '#10B981',
      'Amarelo': '#F59E0B',
      'Roxo': '#8B5CF6',
      'Cinza': '#6B7280',
      'Marrom': '#92400E'
    };
    return colorMap[colorName] || '#6B7280';
  };

  const defaultTrigger = (
    <Button variant="outline" size="sm">
      <Eye className="h-4 w-4 mr-2" />
      Preview
    </Button>
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Preview do Produto</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Galeria de Imagens */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              {product.images && product.images.length > 0 ? (
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <Eye className="h-12 w-12 mx-auto mb-2" />
                    <p>Nenhuma imagem</p>
                  </div>
                </div>
              )}
            </div>
            
            {product.images && product.images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === index ? 'border-primary' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Informações do Produto */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-2">
                <h1 className="text-2xl font-bold">{product.name || "Nome do Produto"}</h1>
                <Button variant="ghost" size="sm">
                  <Heart className="h-5 w-5" />
                </Button>
              </div>
              
              {product.category && (
                <Badge variant="secondary" className="mb-2">
                  {typeof product.category === 'string' ? product.category : product.category.name}
                </Badge>
              )}
              
              <div className="flex items-center space-x-2 mb-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">(4.0) • 23 avaliações</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-3xl font-bold text-primary">
                  {product.price ? formatPrice(product.price) : "R$ 0,00"}
                </span>
                {product.originalPrice && product.originalPrice > (product.price || 0) && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                    <Badge variant="destructive">
                      -{calculateDiscount()}%
                    </Badge>
                  </>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                ou 3x de {product.price ? formatPrice(product.price / 3) : "R$ 0,00"} sem juros
              </p>
            </div>

            {product.description && (
              <div>
                <h3 className="font-semibold mb-2">Descrição</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Seleção de Tamanho */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Tamanho</h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size, index) => (
                    <Button
                      key={index}
                      variant={selectedSize === (typeof size === 'string' ? size : size.size) ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedSize(typeof size === 'string' ? size : size.size)}
                      disabled={typeof size === 'object' && !size.available}
                    >
                      {typeof size === 'string' ? size : size.size}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Seleção de Cor */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Cor</h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedColor(typeof color === 'string' ? color : color.name)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        selectedColor === (typeof color === 'string' ? color : color.name)
                          ? 'border-gray-900 scale-110' 
                          : 'border-gray-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: getColorHex(typeof color === 'string' ? color : color.name) }}
                      title={typeof color === 'string' ? color : color.name}
                      disabled={typeof color === 'object' && !color.available}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Quantidade */}
            <div>
              <h3 className="font-semibold mb-2">Quantidade</h3>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </Button>
                <span className="w-12 text-center">{quantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </Button>
              </div>
            </div>

            {/* Estoque */}
            {product.stock !== undefined && (
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  product.stock > 10 ? 'bg-green-500' : 
                  product.stock > 0 ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <span className="text-sm text-muted-foreground">
                  {product.stock > 0 ? `${product.stock} em estoque` : 'Fora de estoque'}
                </span>
              </div>
            )}

            {/* Botões de Ação */}
            <div className="space-y-3">
              <Button className="w-full" size="lg" disabled={product.stock === 0}>
                <ShoppingCart className="h-5 w-5 mr-2" />
                Adicionar ao Carrinho
              </Button>
              <Button variant="outline" className="w-full" size="lg">
                Comprar Agora
              </Button>
            </div>

            <Separator />

            {/* Informações Adicionais */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm">
                <Truck className="h-4 w-4 text-muted-foreground" />
                <span>Frete grátis para compras acima de R$ 199</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span>Compra 100% segura</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <RotateCcw className="h-4 w-4 text-muted-foreground" />
                <span>Troca grátis em até 30 dias</span>
              </div>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Tags</h3>
                <div className="flex flex-wrap gap-1">
                  {product.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Produto em Destaque */}
            {product.featured && (
              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-3">
                  <div className="flex items-center space-x-2">
                    <Star className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-800">
                      Produto em Destaque
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}