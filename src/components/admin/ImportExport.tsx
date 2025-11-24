import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Download, 
  Upload, 
  FileJson, 
  FileSpreadsheet, 
  AlertCircle, 
  CheckCircle, 
  X,
  FileText,
  Database
} from "lucide-react";
import { Product } from "@/types/product";

interface ImportExportProps {
  products: Product[];
  onImportProducts: (products: Product[]) => void;
}

interface ImportResult {
  success: number;
  errors: Array<{
    row: number;
    message: string;
    data?: any;
  }>;
  warnings: Array<{
    row: number;
    message: string;
    data?: any;
  }>;
}

export default function ImportExport({ products, onImportProducts }: ImportExportProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Exportar produtos para JSON
  const exportToJSON = () => {
    const dataStr = JSON.stringify(products, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `produtos_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Exportação concluída",
      description: `${products.length} produto(s) exportado(s) para JSON.`
    });
  };

  // Exportar produtos para CSV
  const exportToCSV = () => {
    const headers = [
      'ID', 'Nome', 'Descrição', 'Preço', 'Preço Original', 'Categoria', 
      'Estoque', 'SKU', 'Destaque', 'Ativo', 'Tags', 'Tamanhos', 'Cores'
    ];

    const csvContent = [
      headers.join(','),
      ...products.map(product => [
        product.id,
        `"${product.name}"`,
        `"${product.description || ''}"`,
        product.price,
        product.originalPrice || '',
        `"${product.category}"`,
        product.stock,
        `"${product.sku || ''}"`,
        product.featured ? 'Sim' : 'Não',
        product.isActive ? 'Sim' : 'Não',
        `"${product.tags?.join(';') || ''}"`,
        `"${product.sizes?.join(';') || ''}"`,
        `"${product.colors?.join(';') || ''}"`
      ].join(','))
    ].join('\n');

    const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `produtos_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Exportação concluída",
      description: `${products.length} produto(s) exportado(s) para CSV.`
    });
  };

  // Validar dados do produto
  const validateProduct = (product: any, row: number): { isValid: boolean; errors: string[]; warnings: string[] } => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Campos obrigatórios
    if (!product.name || typeof product.name !== 'string' || product.name.trim() === '') {
      errors.push('Nome é obrigatório');
    }

    if (!product.price || typeof product.price !== 'number' || product.price <= 0) {
      errors.push('Preço deve ser um número maior que zero');
    }

    if (!product.category || typeof product.category !== 'string' || product.category.trim() === '') {
      errors.push('Categoria é obrigatória');
    }

    // Validações de formato
    if (product.stock !== undefined && (typeof product.stock !== 'number' || product.stock < 0)) {
      errors.push('Estoque deve ser um número não negativo');
    }

    if (product.originalPrice !== undefined && (typeof product.originalPrice !== 'number' || product.originalPrice < 0)) {
      errors.push('Preço original deve ser um número não negativo');
    }

    // Avisos
    if (!product.description || product.description.trim() === '') {
      warnings.push('Produto sem descrição');
    }

    if (!product.images || !Array.isArray(product.images) || product.images.length === 0) {
      warnings.push('Produto sem imagens');
    }

    if (product.stock === undefined || product.stock === 0) {
      warnings.push('Produto sem estoque definido');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  };

  // Processar arquivo importado
  const processImportFile = async (file: File) => {
    setIsImporting(true);
    setImportProgress(0);
    setImportResult(null);

    try {
      const text = await file.text();
      let data: any[];

      if (file.name.endsWith('.json')) {
        data = JSON.parse(text);
        if (!Array.isArray(data)) {
          throw new Error('O arquivo JSON deve conter um array de produtos');
        }
      } else if (file.name.endsWith('.csv')) {
        const lines = text.split('\n');
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        data = lines.slice(1)
          .filter(line => line.trim())
          .map((line, index) => {
            const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
            const product: any = {};
            
            headers.forEach((header, i) => {
              const value = values[i] || '';
              switch (header.toLowerCase()) {
                case 'id':
                  product.id = value;
                  break;
                case 'nome':
                  product.name = value;
                  break;
                case 'descrição':
                  product.description = value;
                  break;
                case 'preço':
                  product.price = parseFloat(value) || 0;
                  break;
                case 'preço original':
                  product.originalPrice = value ? parseFloat(value) : undefined;
                  break;
                case 'categoria':
                  product.category = value;
                  break;
                case 'estoque':
                  product.stock = parseInt(value) || 0;
                  break;
                case 'sku':
                  product.sku = value;
                  break;
                case 'destaque':
                  product.featured = value.toLowerCase() === 'sim';
                  break;
                case 'ativo':
                  product.isActive = value.toLowerCase() === 'sim';
                  break;
                case 'tags':
                  product.tags = value ? value.split(';').map(t => t.trim()) : [];
                  break;
                default:
                  break;
              }
            });
            
            return product;
          });
      } else {
        throw new Error('Formato de arquivo não suportado. Use JSON ou CSV.');
      }

      // Validar e processar produtos
      const result: ImportResult = {
        success: 0,
        errors: [],
        warnings: []
      };

      const validProducts: Product[] = [];

      for (let i = 0; i < data.length; i++) {
        const product = data[i];
        const validation = validateProduct(product, i + 1);

        setImportProgress(((i + 1) / data.length) * 100);

        if (validation.isValid) {
          // Gerar ID se não existir
          if (!product.id) {
            product.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
          }

          // Definir valores padrão
          const processedProduct: Product = {
            id: product.id,
            name: product.name,
            description: product.description || '',
            price: product.price,
            originalPrice: product.originalPrice,
            category: product.category,
            images: product.images || [],
            stock: product.stock || 0,
            sku: product.sku || '',
            featured: product.featured || false,
            bestseller: product.bestseller || false,
            new: product.new || false,
            slug: product.slug || product.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
            isActive: product.isActive !== false,
            tags: product.tags || [],
            sizes: product.sizes || [],
            colors: product.colors || [],
            createdAt: new Date(),
            updatedAt: new Date()
          };

          validProducts.push(processedProduct);
          result.success++;
        } else {
          result.errors.push({
            row: i + 1,
            message: validation.errors.join(', '),
            data: product
          });
        }

        // Adicionar avisos
        validation.warnings.forEach(warning => {
          result.warnings.push({
            row: i + 1,
            message: warning,
            data: product
          });
        });

        // Simular delay para mostrar progresso
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      setImportResult(result);

      if (validProducts.length > 0) {
        onImportProducts(validProducts);
        toast({
          title: "Importação concluída",
          description: `${result.success} produto(s) importado(s) com sucesso.`
        });
      }

    } catch (error) {
      toast({
        title: "Erro na importação",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
      setImportProgress(0);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processImportFile(file);
      setShowImportDialog(true);
    }
  };

  const downloadTemplate = () => {
    const template = {
      id: "exemplo-1",
      name: "Vestido Exemplo",
      description: "Descrição do produto exemplo",
      price: 199.90,
      originalPrice: 249.90,
      category: "Vestidos",
      stock: 10,
      sku: "VEST-001",
      featured: true,
      isActive: true,
      tags: ["novo", "promoção"],
      images: ["https://exemplo.com/imagem1.jpg"],
      sizes: [
        { id: "p", name: "P", available: true },
        { id: "m", name: "M", available: true }
      ],
      colors: [
        { id: "azul", name: "Azul", hex: "#0000FF", available: true }
      ]
    };

    const dataStr = JSON.stringify([template], null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template_produtos.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Template baixado",
      description: "Use este arquivo como modelo para importação."
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Importar/Exportar Produtos</h2>
        <p className="text-muted-foreground">
          Gerencie seus produtos em lote através de arquivos JSON ou CSV
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Exportação */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Exportar Produtos
            </CardTitle>
            <CardDescription>
              Baixe todos os produtos cadastrados
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Total de produtos</span>
              </div>
              <Badge variant="secondary">{products.length}</Badge>
            </div>

            <div className="space-y-2">
              <Button onClick={exportToJSON} className="w-full" variant="outline">
                <FileJson className="h-4 w-4 mr-2" />
                Exportar como JSON
              </Button>
              <Button onClick={exportToCSV} className="w-full" variant="outline">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Exportar como CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Importação */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Importar Produtos
            </CardTitle>
            <CardDescription>
              Adicione produtos em lote via arquivo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Formatos suportados: JSON e CSV. Baixe o template para ver a estrutura correta.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Button onClick={downloadTemplate} className="w-full" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Baixar Template
              </Button>
              
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.csv"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              <Button 
                onClick={() => fileInputRef.current?.click()} 
                className="w-full"
                disabled={isImporting}
              >
                <Upload className="h-4 w-4 mr-2" />
                {isImporting ? 'Importando...' : 'Selecionar Arquivo'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dialog de Progresso/Resultado da Importação */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {isImporting ? 'Importando Produtos' : 'Resultado da Importação'}
            </DialogTitle>
            <DialogDescription>
              {isImporting 
                ? 'Processando arquivo, aguarde...' 
                : 'Confira o resultado da importação abaixo'
              }
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {isImporting && (
              <div className="space-y-2">
                <Progress value={importProgress} className="w-full" />
                <p className="text-sm text-center text-muted-foreground">
                  {Math.round(importProgress)}% concluído
                </p>
              </div>
            )}

            {importResult && (
              <div className="space-y-4">
                {/* Resumo */}
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-green-600">
                        {importResult.success}
                      </div>
                      <div className="text-sm text-muted-foreground">Sucessos</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4 text-center">
                      <X className="h-8 w-8 text-red-500 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-red-600">
                        {importResult.errors.length}
                      </div>
                      <div className="text-sm text-muted-foreground">Erros</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4 text-center">
                      <AlertCircle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-yellow-600">
                        {importResult.warnings.length}
                      </div>
                      <div className="text-sm text-muted-foreground">Avisos</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Erros */}
                {importResult.errors.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-red-600 mb-2">Erros encontrados:</h4>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {importResult.errors.map((error, index) => (
                        <Alert key={index} variant="destructive">
                          <AlertDescription>
                            <strong>Linha {error.row}:</strong> {error.message}
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  </div>
                )}

                {/* Avisos */}
                {importResult.warnings.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-yellow-600 mb-2">Avisos:</h4>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {importResult.warnings.slice(0, 5).map((warning, index) => (
                        <Alert key={index}>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Linha {warning.row}:</strong> {warning.message}
                          </AlertDescription>
                        </Alert>
                      ))}
                      {importResult.warnings.length > 5 && (
                        <p className="text-sm text-muted-foreground text-center">
                          ... e mais {importResult.warnings.length - 5} avisos
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button 
              onClick={() => setShowImportDialog(false)}
              disabled={isImporting}
            >
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}