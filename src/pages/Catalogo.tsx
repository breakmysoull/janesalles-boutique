import { PageLayout } from '@/components/layout/PageLayout';
import { ProductCard } from '@/components/product/ProductCard';
import { getFeaturedProducts, getProductsByCategory } from '@/data/products';
import { useSearchParams } from 'react-router-dom';
import { useDocumentMeta } from '@/hooks/use-document-meta';

const Catalogo = () => {
  const [searchParams] = useSearchParams();
  const categoria = searchParams.get('categoria');
  
  const products = categoria ? getProductsByCategory(categoria) : getFeaturedProducts();

  const title = categoria
    ? `UauFashion - ${categoria.charAt(0).toUpperCase() + categoria.slice(1)}`
    : 'UauFashion - Catálogo';
  const description = categoria
    ? `Explore ${categoria} plus size com elegância e conforto.`
    : 'Explore nosso catálogo completo de moda gospel plus size.';

  useDocumentMeta({
    title,
    description,
    image: '/priscilla-du-preez-JGyRJlk3idE-unsplash.jpg',
    url: categoria ? `/catalogo?categoria=${categoria}` : '/catalogo',
  });

  return (
    <PageLayout title={categoria ? categoria.charAt(0).toUpperCase() + categoria.slice(1) : 'Catálogo'}>
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">
            {categoria ? categoria.charAt(0).toUpperCase() + categoria.slice(1) : 'Catálogo'}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {categoria 
              ? `Explore nossa seleção de ${categoria} com estilo e elegância`
              : 'Explore nossa coleção completa com estilo e elegância'
            }
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </PageLayout>
  );
};

export default Catalogo;
