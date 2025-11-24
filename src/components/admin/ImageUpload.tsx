import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, FileUp, Image as ImageIcon, AlertCircle } from "lucide-react";

interface ImageUploadProps {
  images: File[];
  onImagesChange: (images: File[]) => void;
  maxImages?: number;
  maxSizePerImage?: number; // em MB
  acceptedFormats?: string[];
}

interface ImagePreview {
  file: File;
  url: string;
  isUploading?: boolean;
  uploadProgress?: number;
  error?: string;
}

export default function ImageUpload({
  images,
  onImagesChange,
  maxImages = 5,
  maxSizePerImage = 10,
  acceptedFormats = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
}: ImageUploadProps) {
  const [previews, setPreviews] = useState<ImagePreview[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const validateFile = (file: File): string | null => {
    if (!acceptedFormats.includes(file.type)) {
      return `Formato não suportado. Use: ${acceptedFormats.map(f => f.split('/')[1]).join(', ')}`;
    }
    
    if (file.size > maxSizePerImage * 1024 * 1024) {
      return `Arquivo muito grande. Máximo: ${maxSizePerImage}MB`;
    }
    
    return null;
  };

  const createPreview = useCallback((file: File): Promise<ImagePreview> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const error = validateFile(file);
        resolve({
          file,
          url: e.target?.result as string,
          error: error || undefined
        });
      };
      reader.readAsDataURL(file);
    });
  }, [maxSizePerImage, acceptedFormats]);

  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const currentCount = images.length;
    
    if (currentCount + fileArray.length > maxImages) {
      toast({
        title: "Limite excedido",
        description: `Você pode adicionar no máximo ${maxImages} imagens.`,
        variant: "destructive"
      });
      return;
    }

    const newPreviews: ImagePreview[] = [];
    const validFiles: File[] = [];

    for (const file of fileArray) {
      const preview = await createPreview(file);
      newPreviews.push(preview);
      
      if (!preview.error) {
        validFiles.push(file);
      }
    }

    setPreviews(prev => [...prev, ...newPreviews]);
    
    if (validFiles.length > 0) {
      onImagesChange([...images, ...validFiles]);
      toast({
        title: "Imagens adicionadas",
        description: `${validFiles.length} imagem(ns) adicionada(s) com sucesso.`
      });
    }

    if (newPreviews.some(p => p.error)) {
      toast({
        title: "Alguns arquivos foram rejeitados",
        description: "Verifique os formatos e tamanhos dos arquivos.",
        variant: "destructive"
      });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      handleFiles(files);
    }
    // Reset input para permitir selecionar o mesmo arquivo novamente
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files) {
      handleFiles(files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    
    onImagesChange(newImages);
    setPreviews(newPreviews);
    
    toast({
      title: "Imagem removida",
      description: "A imagem foi removida com sucesso."
    });
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    const newImages = [...images];
    const newPreviews = [...previews];
    
    // Trocar posições
    [newImages[fromIndex], newImages[toIndex]] = [newImages[toIndex], newImages[fromIndex]];
    [newPreviews[fromIndex], newPreviews[toIndex]] = [newPreviews[toIndex], newPreviews[fromIndex]];
    
    onImagesChange(newImages);
    setPreviews(newPreviews);
  };

  // Sincronizar previews com images prop
  useEffect(() => {
    if (images.length === 0 && previews.length > 0) {
      setPreviews([]);
    }
  }, [images.length, previews.length]);

  return (
    <div className="space-y-4">
      {/* Área de Upload */}
      <Card 
        className={`border-2 border-dashed transition-colors ${
          isDragOver 
            ? 'border-primary bg-primary/5' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <CardContent className="p-8">
          <div className="text-center">
            <div className="mx-auto mb-4">
              {isDragOver ? (
                <FileUp className="h-12 w-12 text-primary animate-bounce" />
              ) : (
                <Upload className="h-12 w-12 text-gray-400" />
              )}
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-medium">
                {isDragOver ? 'Solte as imagens aqui' : 'Adicionar imagens do produto'}
              </h3>
              <p className="text-sm text-muted-foreground">
                Arraste e solte ou clique para selecionar
              </p>
              <p className="text-xs text-muted-foreground">
                Máximo {maxImages} imagens • {acceptedFormats.map(f => f.split('/')[1].toUpperCase()).join(', ')} • Até {maxSizePerImage}MB cada
              </p>
            </div>
            
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => fileInputRef.current?.click()}
              disabled={images.length >= maxImages}
            >
              <ImageIcon className="h-4 w-4 mr-2" />
              Selecionar Imagens
            </Button>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={acceptedFormats.join(',')}
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </CardContent>
      </Card>

      {/* Preview das Imagens */}
      {previews.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">
              Imagens selecionadas ({previews.length}/{maxImages})
            </h4>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onImagesChange([]);
                setPreviews([]);
              }}
            >
              Limpar todas
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {previews.map((preview, index) => (
              <Card key={index} className="relative overflow-hidden">
                <CardContent className="p-0">
                  <div className="aspect-square relative">
                    <img
                      src={preview.url}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Overlay com ações */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      {index > 0 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => moveImage(index, index - 1)}
                        >
                          ←
                        </Button>
                      )}
                      {index < previews.length - 1 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => moveImage(index, index + 1)}
                        >
                          →
                        </Button>
                      )}
                    </div>
                    
                    {/* Botão de remover */}
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => removeImage(index)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    
                    {/* Badge de imagem principal */}
                    {index === 0 && (
                      <Badge className="absolute bottom-2 left-2 text-xs">
                        Principal
                      </Badge>
                    )}
                    
                    {/* Indicador de erro */}
                    {preview.error && (
                      <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                        <div className="bg-white rounded-lg p-2 max-w-[90%]">
                          <div className="flex items-center gap-1 text-red-600">
                            <AlertCircle className="h-3 w-3" />
                            <span className="text-xs">{preview.error}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Barra de progresso de upload */}
                    {preview.isUploading && (
                      <div className="absolute bottom-0 left-0 right-0 p-2">
                        <Progress value={preview.uploadProgress || 0} className="h-1" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="text-xs text-muted-foreground">
            <p>💡 Dica: A primeira imagem será usada como imagem principal do produto.</p>
            <p>Use as setas para reordenar as imagens.</p>
          </div>
        </div>
      )}
    </div>
  );
}