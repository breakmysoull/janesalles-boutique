import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Upload, X, Eye, Download, FileUp, Settings, FileText, Package, Tag } from "lucide-react";
import { Product, ProductCategory, Size, Color } from "@/types/product";
import { getProductsWithFallback, setStoredProducts } from "@/lib/productStore";
import ImageUpload from "@/components/admin/ImageUpload";
import CategoryManager from "@/components/admin/CategoryManager";
import ProductPreview from "@/components/admin/ProductPreview";
import ImportExport from "@/components/admin/ImportExport";

// Dados de exemplo expandidos
const mockProducts: Product[] = [
  {
    id: "1",
    name: "Vestido Elegante Gospel",
    slug: "vestido-elegante-gospel",
    description: "Vestido elegante perfeito para cultos e eventos especiais da igreja.",
    price: 129.90,
    originalPrice: 159.90,
    images: ["/placeholder.svg", "/placeholder.svg"],
    category: { id: "1", name: "Vestidos", slug: "vestidos" },
    sizes: [
      { size: "P", available: true },
      { size: "M", available: true },
      { size: "G", available: true },
      { size: "GG", available: true }
    ],
    colors: [
      { name: "Azul", hex: "#3B82F6", available: true },
      { name: "Preto", hex: "#000000", available: true },
      { name: "Branco", hex: "#FFFFFF", available: true }
    ],
    stock: 10,
    inStock: true,
    featured: true,
    bestseller: true,
    new: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "2",
    name: "Blusa Social Feminina",
    slug: "blusa-social-feminina",
    description: "Blusa social confortável e elegante para o dia a dia.",
    price: 79.90,
    originalPrice: 99.90,
    images: ["/placeholder.svg"],
    category: { id: "2", name: "Blusas", slug: "blusas" },
    sizes: [
      { size: "P", available: true },
      { size: "M", available: true },
      { size: "G", available: true }
    ],
    colors: [
      { name: "Branco", hex: "#FFFFFF", available: true },
      { name: "Rosa", hex: "#EC4899", available: true }
    ],
    stock: 15,
    inStock: true,
    featured: false,
    bestseller: false,
    new: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const categories: ProductCategory[] = [
  { id: "1", name: "Vestidos", slug: "vestidos" },
  { id: "2", name: "Blusas", slug: "blusas" },
  { id: "3", name: "Saias", slug: "saias" },
  { id: "4", name: "Conjuntos", slug: "conjuntos" },
  { id: "5", name: "Acessórios", slug: "acessorios" }
];
const availableSizes: Size[] = [
  { size: "PP", available: true },
  { size: "P", available: true },
  { size: "M", available: true },
  { size: "G", available: true },
  { size: "GG", available: true },
  { size: "XGG", available: true }
];
const availableColors: Color[] = [
  { name: "Branco", hex: "#FFFFFF", available: true },
  { name: "Preto", hex: "#000000", available: true },
  { name: "Azul", hex: "#3B82F6", available: true },
  { name: "Rosa", hex: "#EC4899", available: true },
  { name: "Vermelho", hex: "#EF4444", available: true },
  { name: "Verde", hex: "#10B981", available: true },
  { name: "Amarelo", hex: "#F59E0B", available: true },
  { name: "Roxo", hex: "#8B5CF6", available: true },
  { name: "Cinza", hex: "#6B7280", available: true },
  { name: "Marrom", hex: "#92400E", available: true }
];

interface ProductFormData {
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: ProductCategory | "";
  sizes: Size[];
  colors: Color[];
  images: File[];
  inStock: boolean;
  featured: boolean;
}

export default function Produtos() {
  const [products, setProducts] = useState<Product[]>(getProductsWithFallback(mockProducts));
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState("products");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    description: "",
    price: 0,
    originalPrice: 0,
    category: "",
    sizes: [],
    colors: [],
    images: [],
    inStock: true,
    featured: false
  });

  const [previewImages, setPreviewImages] = useState<string[]>([]);

  // Persistir alterações dos produtos no store (localStorage)
  // Garantindo integração com o site (Catálogo e Detalhe do Produto)
  useEffect(() => {
    setStoredProducts(products);
  }, [products]);

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: 0,
      originalPrice: 0,
      category: "",
      sizes: [],
      colors: [],
      images: [],
      inStock: true,
      featured: false
    });
    setPreviewImages([]);
    setEditingProduct(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setFormData(prev => ({ ...prev, images: [...prev.images, ...files] }));
      
      // Criar previews das imagens
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreviewImages(prev => [...prev, e.target?.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setPreviewImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSizeToggle = (size: Size) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.some(s => s.size === size.size)
        ? prev.sizes.filter(s => s.size !== size.size)
        : [...prev.sizes, size]
    }));
  };

  const handleColorToggle = (color: Color) => {
    setFormData(prev => ({
      ...prev,
      colors: prev.colors.some(c => c.name === color.name)
        ? prev.colors.filter(c => c.name !== color.name)
        : [...prev.colors, color]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || !formData.category || formData.price <= 0) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    const slug = formData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    
    if (editingProduct) {
      // Editar produto existente
      setProducts(prev => prev.map(product => 
        product.id === editingProduct.id 
          ? {
              ...product,
              name: formData.name,
              slug,
              description: formData.description,
              price: formData.price,
              originalPrice: formData.originalPrice,
              category: formData.category as ProductCategory,
              sizes: formData.sizes,
              colors: formData.colors,
              inStock: formData.inStock,
              featured: formData.featured,
              updatedAt: new Date()
            }
          : product
      ));
      toast({
        title: "Sucesso",
        description: "Produto atualizado com sucesso!"
      });
    } else {
      // Criar novo produto
      const newProduct: Product = {
        id: Date.now().toString(),
        name: formData.name,
        slug,
        description: formData.description,
        price: formData.price,
        originalPrice: formData.originalPrice,
        images: ["/placeholder.svg"], // Em produção, aqui seria o upload real das imagens
        category: formData.category as ProductCategory,
        sizes: formData.sizes,
        colors: formData.colors,
        stock: 0, // Valor padrão para estoque
        inStock: formData.inStock,
        featured: formData.featured,
        bestseller: false, // Valor padrão
        new: true, // Produtos novos são marcados como "new" por padrão
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setProducts(prev => [...prev, newProduct]);
      toast({
        title: "Sucesso",
        description: "Produto criado com sucesso!"
      });
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      category: product.category,
      sizes: product.sizes,
      colors: product.colors,
      images: [],
      inStock: product.inStock,
      featured: product.featured || false
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setProducts(prev => prev.filter(product => product.id !== id));
    toast({
      title: "Sucesso",
      description: "Produto removido com sucesso!"
    });
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || product.category.slug === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const exportProducts = () => {
    const dataStr = JSON.stringify(products, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'produtos.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    toast({
      title: "Sucesso",
      description: "Produtos exportados com sucesso!"
    });
  };

  const handleImportProducts = (importedProducts: Product[]) => {
    setProducts(prev => [...prev, ...importedProducts]);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gerenciar Produtos</h1>
          <p className="text-muted-foreground">
            Gerencie o catálogo de produtos da sua loja
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="products" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Produtos
          </TabsTrigger>
          <TabsTrigger value="categories" className="flex items-center gap-2">
            <Tag className="h-4 w-4" />
            Categorias
          </TabsTrigger>
          <TabsTrigger value="import-export" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Importar/Exportar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">Lista de Produtos</h2>
              <p className="text-muted-foreground">
                Adicione, edite e gerencie os produtos da sua loja
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={exportProducts}>
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Novo Produto
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingProduct ? "Editar Produto" : "Novo Produto"}
                </DialogTitle>
                <DialogDescription>
                  Preencha as informações do produto abaixo.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="basic">Informações Básicas</TabsTrigger>
                    <TabsTrigger value="details">Detalhes</TabsTrigger>
                    <TabsTrigger value="images">Imagens</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="basic" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nome do Produto *</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Ex: Vestido Elegante Gospel"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="category">Categoria *</Label>
                        <Select
                          value={typeof formData.category === 'object' ? formData.category.id : formData.category}
                          onValueChange={(value) => {
                            const selectedCategory = categories.find(cat => cat.id === value);
                            setFormData(prev => ({ ...prev, category: selectedCategory || "" }));
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma categoria" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(category => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="description">Descrição *</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Descreva o produto..."
                        rows={4}
                        required
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="price">Preço (R$) *</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.price}
                          onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="originalPrice">Preço Original (R$)</Label>
                        <Input
                          id="originalPrice"
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.originalPrice}
                          onChange={(e) => setFormData(prev => ({ ...prev, originalPrice: parseFloat(e.target.value) || 0 }))}
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="details" className="space-y-4">
                    <div className="space-y-4">
                      <div>
                        <Label className="text-base font-medium">Tamanhos Disponíveis</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {availableSizes.map(size => (
                            <Button
                              key={size.size}
                              type="button"
                              variant={formData.sizes.some(s => s.size === size.size) ? "default" : "outline"}
                              size="sm"
                              onClick={() => handleSizeToggle(size)}
                            >
                              {size.size}
                            </Button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <Label className="text-base font-medium">Cores Disponíveis</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {availableColors.map(color => (
                            <Button
                              key={color.name}
                              type="button"
                              variant={formData.colors.some(c => c.name === color.name) ? "default" : "outline"}
                              size="sm"
                              onClick={() => handleColorToggle(color)}
                              className="flex items-center gap-2"
                            >
                              <div 
                                className="w-3 h-3 rounded-full border border-gray-300" 
                                style={{ backgroundColor: color.hex }}
                              />
                              {color.name}
                            </Button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="inStock"
                            checked={formData.inStock}
                            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, inStock: checked }))}
                          />
                          <Label htmlFor="inStock">Em Estoque</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="featured"
                            checked={formData.featured}
                            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, featured: checked }))}
                          />
                          <Label htmlFor="featured">Produto em Destaque</Label>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="images" className="space-y-4">
                    <div>
                      <Label>Imagens do Produto</Label>
                      <p className="text-sm text-muted-foreground mb-4">
                        Adicione até 10 imagens do produto. A primeira imagem será a principal.
                      </p>
                      <ImageUpload
                        images={formData.images}
                        onImagesChange={(images) => setFormData(prev => ({ ...prev, images }))}
                        maxImages={10}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {editingProduct ? "Atualizar" : "Criar"} Produto
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Produtos</CardTitle>
          <CardDescription>
            {products.length} produto(s) cadastrado(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Input
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {product.sizes.map(s => s.size).join(", ")} • {product.colors.map(c => c.name).join(", ")}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {product.category.name.charAt(0).toUpperCase() + product.category.name.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">R$ {product.price.toFixed(2)}</div>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <div className="text-sm text-muted-foreground line-through">
                          R$ {product.originalPrice.toFixed(2)}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant={product.inStock ? "default" : "secondary"}>
                        {product.inStock ? "Em Estoque" : "Fora de Estoque"}
                      </Badge>
                      {product.featured && (
                        <Badge variant="outline">Destaque</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                          <ProductPreview product={product} />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(product)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </TabsContent>

    <TabsContent value="categories">
      <CategoryManager />
    </TabsContent>

    <TabsContent value="import-export">
      <ImportExport 
        products={products} 
        onImportProducts={handleImportProducts} 
      />
    </TabsContent>
  </Tabs>
</div>
);
}
