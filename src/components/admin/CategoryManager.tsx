import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Tag, Palette } from "lucide-react";
import { ProductCategory } from "@/types/product";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  isActive: boolean;
  productCount: number;
  createdAt: Date;
}

interface CategoryFormData {
  name: string;
  description: string;
  color: string;
  isActive: boolean;
}

const predefinedColors = [
  { name: "Azul", value: "#3B82F6" },
  { name: "Verde", value: "#10B981" },
  { name: "Roxo", value: "#8B5CF6" },
  { name: "Rosa", value: "#EC4899" },
  { name: "Laranja", value: "#F59E0B" },
  { name: "Vermelho", value: "#EF4444" },
  { name: "Cinza", value: "#6B7280" },
  { name: "Índigo", value: "#6366F1" }
];

// Dados de exemplo
const mockCategories: Category[] = [
  {
    id: "1",
    name: "Vestidos",
    slug: "vestidos",
    description: "Vestidos elegantes para todas as ocasiões",
    color: "#3B82F6",
    isActive: true,
    productCount: 15,
    createdAt: new Date()
  },
  {
    id: "2",
    name: "Blusas",
    slug: "blusas",
    description: "Blusas sociais e casuais",
    color: "#10B981",
    isActive: true,
    productCount: 23,
    createdAt: new Date()
  },
  {
    id: "3",
    name: "Saias",
    slug: "saias",
    description: "Saias modernas e confortáveis",
    color: "#8B5CF6",
    isActive: true,
    productCount: 8,
    createdAt: new Date()
  },
  {
    id: "4",
    name: "Conjuntos",
    slug: "conjuntos",
    description: "Conjuntos coordenados",
    color: "#EC4899",
    isActive: false,
    productCount: 0,
    createdAt: new Date()
  }
];

export default function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<CategoryFormData>({
    name: "",
    description: "",
    color: predefinedColors[0].value,
    isActive: true
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      color: predefinedColors[0].value,
      isActive: true
    });
    setEditingCategory(null);
  };

  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
      .replace(/\s+/g, '-') // Substitui espaços por hífens
      .replace(/-+/g, '-') // Remove hífens duplicados
      .trim();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: "Erro",
        description: "O nome da categoria é obrigatório.",
        variant: "destructive"
      });
      return;
    }

    const slug = generateSlug(formData.name);
    
    // Verificar se já existe uma categoria com o mesmo slug
    const existingCategory = categories.find(cat => 
      cat.slug === slug && cat.id !== editingCategory?.id
    );
    
    if (existingCategory) {
      toast({
        title: "Erro",
        description: "Já existe uma categoria com este nome.",
        variant: "destructive"
      });
      return;
    }

    if (editingCategory) {
      // Editar categoria existente
      setCategories(prev => prev.map(category => 
        category.id === editingCategory.id 
          ? {
              ...category,
              name: formData.name,
              slug,
              description: formData.description,
              color: formData.color,
              isActive: formData.isActive
            }
          : category
      ));
      toast({
        title: "Sucesso",
        description: "Categoria atualizada com sucesso!"
      });
    } else {
      // Criar nova categoria
      const newCategory: Category = {
        id: Date.now().toString(),
        name: formData.name,
        slug,
        description: formData.description,
        color: formData.color,
        isActive: formData.isActive,
        productCount: 0,
        createdAt: new Date()
      };
      
      setCategories(prev => [...prev, newCategory]);
      toast({
        title: "Sucesso",
        description: "Categoria criada com sucesso!"
      });
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      color: category.color,
      isActive: category.isActive
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    const category = categories.find(cat => cat.id === id);
    
    if (category && category.productCount > 0) {
      toast({
        title: "Erro",
        description: `Não é possível excluir a categoria "${category.name}" pois ela possui ${category.productCount} produto(s) associado(s).`,
        variant: "destructive"
      });
      return;
    }

    setCategories(prev => prev.filter(category => category.id !== id));
    toast({
      title: "Sucesso",
      description: "Categoria removida com sucesso!"
    });
  };

  const toggleCategoryStatus = (id: string) => {
    setCategories(prev => prev.map(category => 
      category.id === id 
        ? { ...category, isActive: !category.isActive }
        : category
    ));
    
    const category = categories.find(cat => cat.id === id);
    toast({
      title: "Status atualizado",
      description: `Categoria "${category?.name}" ${category?.isActive ? 'desativada' : 'ativada'}.`
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Gerenciar Categorias</h2>
          <p className="text-muted-foreground">
            Organize seus produtos em categorias
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Categoria
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? "Editar Categoria" : "Nova Categoria"}
              </DialogTitle>
              <DialogDescription>
                Preencha as informações da categoria abaixo.
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Categoria *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Vestidos"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descreva a categoria..."
                  rows={3}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Cor da Categoria</Label>
                <div className="flex flex-wrap gap-2">
                  {predefinedColors.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        formData.color === color.value 
                          ? 'border-gray-900 scale-110' 
                          : 'border-gray-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                      onClick={() => setFormData(prev => ({ ...prev, color: color.value }))}
                      title={color.name}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                    className="w-16 h-8 p-1 border rounded"
                  />
                  <span className="text-sm text-muted-foreground">Cor personalizada</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="isActive">Categoria ativa</Label>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingCategory ? "Atualizar" : "Criar"} Categoria
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Categorias</CardTitle>
          <CardDescription>
            {categories.length} categoria(s) cadastrada(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Categoria</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Produtos</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full border"
                        style={{ backgroundColor: category.color }}
                      />
                      <div>
                        <div className="font-medium">{category.name}</div>
                        <div className="text-sm text-muted-foreground">
                          /{category.slug}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs truncate" title={category.description}>
                      {category.description || "—"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {category.productCount} produto(s)
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge variant={category.isActive ? "default" : "secondary"}>
                        {category.isActive ? "Ativa" : "Inativa"}
                      </Badge>
                      <Switch
                        checked={category.isActive}
                        onCheckedChange={() => toggleCategoryStatus(category.id)}
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(category)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(category.id)}
                        disabled={category.productCount > 0}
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
    </div>
  );
}