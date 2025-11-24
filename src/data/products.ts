import { Product, ProductCategory } from '@/types/product';
import { getStoredProducts } from '@/lib/productStore';

export const categories: ProductCategory[] = [
  { id: '1', name: 'Vestidos', slug: 'vestidos' },
  { id: '2', name: 'Saias', slug: 'saias' },
  { id: '3', name: 'Blusas', slug: 'blusas' },
  { id: '4', name: 'Conjuntos', slug: 'conjuntos' },
  { id: '5', name: 'Calças', slug: 'calcas' },
  { id: '6', name: 'Acessórios', slug: 'acessorios' },
];

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Vestido Midi Floral Elegance',
    description: 'Vestido midi com estampa floral delicada, perfeito para cultos e ocasiões especiais. Tecido fluido e confortável.',
    price: 189.90,
    originalPrice: 259.90,
    images: ['/heather-ford-5gkYsrH_ebY-unsplash.jpg'],
    category: categories[0],
    sizes: [
      { size: '44', available: true },
      { size: '46', available: true },
      { size: '48', available: true },
      { size: '50', available: true },
      { size: '52', available: false },
      { size: '54', available: true },
      { size: '56', available: true },
      { size: '58', available: true },
      { size: '60', available: true },
    ],
    colors: [
      { name: 'Rosa', hex: '#FFB6C1', available: true },
      { name: 'Azul', hex: '#87CEEB', available: true },
      { name: 'Branco', hex: '#FFFFFF', available: true },
    ],
    featured: true,
    bestseller: true,
    new: false,
    stock: 15,
    fabric: 'Viscose com elastano',
    measurements: 'Comprimento: 110cm (tamanho 48)',
    care: 'Lavar à mão ou máquina no modo delicado',
    slug: 'vestido-midi-floral-elegance',
  },
  {
    id: '2',
    name: 'Saia Longa Plissada Grace',
    description: 'Saia longa plissada com cintura alta, ideal para um visual elegante e modesto.',
    price: 149.90,
    images: ['/crew-EMWgB-BTyh0-unsplash.jpg'],
    category: categories[1],
    sizes: [
      { size: '44', available: true },
      { size: '46', available: true },
      { size: '48', available: true },
      { size: '50', available: true },
      { size: '52', available: true },
      { size: '54', available: true },
      { size: '56', available: false },
      { size: '58', available: true },
      { size: '60', available: true },
    ],
    colors: [
      { name: 'Preto', hex: '#000000', available: true },
      { name: 'Bege', hex: '#F5DEB3', available: true },
      { name: 'Marsala', hex: '#8B4513', available: true },
    ],
    featured: true,
    bestseller: false,
    new: true,
    stock: 20,
    fabric: 'Poliéster com forro',
    measurements: 'Comprimento: 95cm (tamanho 48)',
    care: 'Lavar à máquina com água fria',
    slug: 'saia-longa-plissada-grace',
  },
  {
    id: '3',
    name: 'Blusa Social Blessed',
    description: 'Blusa social com detalhes em renda, perfeita para o trabalho ou eventos formais.',
    price: 89.90,
    originalPrice: 119.90,
    images: ['/christian-bolt-VW5VjskNXZ8-unsplash.jpg'],
    category: categories[2],
    sizes: [
      { size: '44', available: true },
      { size: '46', available: true },
      { size: '48', available: true },
      { size: '50', available: true },
      { size: '52', available: true },
      { size: '54', available: true },
      { size: '56', available: true },
      { size: '58', available: true },
      { size: '60', available: true },
    ],
    colors: [
      { name: 'Branco', hex: '#FFFFFF', available: true },
      { name: 'Nude', hex: '#F5E6D3', available: true },
      { name: 'Azul Claro', hex: '#ADD8E6', available: true },
    ],
    featured: false,
    bestseller: true,
    new: false,
    stock: 30,
    fabric: 'Crepe com detalhes em renda',
    measurements: 'Comprimento: 68cm (tamanho 48)',
    care: 'Passar em temperatura baixa',
    slug: 'blusa-social-blessed',
  },
  {
    id: '4',
    name: 'Conjunto Blazer e Calça Faith',
    description: 'Conjunto elegante de blazer estruturado e calça reta, ideal para ocasiões especiais.',
    price: 329.90,
    images: ['/tu-tu-QZGQO3NvsLo-unsplash.jpg'],
    category: categories[3],
    sizes: [
      { size: '44', available: true },
      { size: '46', available: true },
      { size: '48', available: true },
      { size: '50', available: true },
      { size: '52', available: false },
      { size: '54', available: true },
      { size: '56', available: true },
      { size: '58', available: true },
      { size: '60', available: false },
    ],
    colors: [
      { name: 'Preto', hex: '#000000', available: true },
      { name: 'Azul Marinho', hex: '#000080', available: true },
      { name: 'Vinho', hex: '#722F37', available: true },
    ],
    featured: true,
    bestseller: false,
    new: true,
    stock: 10,
    fabric: 'Alfaiataria com elastano',
    measurements: 'Blazer: 75cm, Calça: 102cm (tamanho 48)',
    care: 'Lavagem a seco recomendada',
    slug: 'conjunto-blazer-calca-faith',
  },
  {
    id: '5',
    name: 'Vestido Longo Worship',
    description: 'Vestido longo com manga 3/4 e decote discreto, perfeito para eventos religiosos.',
    price: 219.90,
    images: ['/priscilla-du-preez-JGyRJlk3idE-unsplash.jpg'],
    category: categories[0],
    sizes: [
      { size: '44', available: true },
      { size: '46', available: true },
      { size: '48', available: true },
      { size: '50', available: true },
      { size: '52', available: true },
      { size: '54', available: true },
      { size: '56', available: true },
      { size: '58', available: true },
      { size: '60', available: true },
    ],
    colors: [
      { name: 'Verde Sage', hex: '#87A96B', available: true },
      { name: 'Rosa Antigo', hex: '#C08081', available: true },
      { name: 'Azul Royal', hex: '#4169E1', available: true },
    ],
    featured: false,
    bestseller: true,
    new: false,
    stock: 18,
    fabric: 'Jersey de algodão',
    measurements: 'Comprimento: 135cm (tamanho 48)',
    care: 'Lavar à máquina com cores similares',
    slug: 'vestido-longo-worship',
  },
  {
    id: '6',
    name: 'Calça Pantalona Glory',
    description: 'Calça pantalona de cintura alta com caimento perfeito e tecido que não amassa.',
    price: 169.90,
    originalPrice: 199.90,
    images: ['/micheile-henderson-FpPcoOAk5PI-unsplash.jpg'],
    category: categories[4],
    sizes: [
      { size: '44', available: true },
      { size: '46', available: true },
      { size: '48', available: true },
      { size: '50', available: true },
      { size: '52', available: true },
      { size: '54', available: true },
      { size: '56', available: false },
      { size: '58', available: true },
      { size: '60', available: true },
    ],
    colors: [
      { name: 'Preto', hex: '#000000', available: true },
      { name: 'Cinza', hex: '#808080', available: true },
      { name: 'Caramelo', hex: '#D2691E', available: true },
    ],
    featured: true,
    bestseller: false,
    new: false,
    stock: 22,
    fabric: 'Viscose com poliéster',
    measurements: 'Comprimento: 105cm (tamanho 48)',
    care: 'Passar com ferro morno',
    slug: 'calca-pantalona-glory',
  },
];

export function getProductById(id: string): Product | undefined {
  const products = getStoredProducts() ?? mockProducts;
  return products.find(product => product.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  const products = getStoredProducts() ?? mockProducts;
  return products.find(product => product.slug === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  const products = getStoredProducts() ?? mockProducts;
  return products.filter(product => product.category.slug === categorySlug);
}

export function getFeaturedProducts(): Product[] {
  const products = getStoredProducts() ?? mockProducts;
  return products.filter(product => product.featured);
}

export function getBestSellerProducts(): Product[] {
  const products = getStoredProducts() ?? mockProducts;
  return products.filter(product => product.bestseller);
}

export function getNewProducts(): Product[] {
  const products = getStoredProducts() ?? mockProducts;
  return products.filter(product => product.new);
}
