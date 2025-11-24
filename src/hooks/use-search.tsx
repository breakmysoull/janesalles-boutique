import { useState, useEffect, useMemo } from 'react';
import { mockProducts } from '@/data/products';
import { Product } from '@/types/product';

export interface SearchResult {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  slug: string;
}

export function useSearch() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  // Debounce da query para evitar cálculos a cada tecla
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  // Abrir/fechar com base na query debounced
  useEffect(() => {
    setIsOpen(debouncedQuery.length >= 2);
  }, [debouncedQuery]);

  // Converter produtos para resultados de busca
  const searchResults = useMemo(() => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 2) return [];

    const filtered = mockProducts
      .filter(product => 
        product.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        product.category.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(debouncedQuery.toLowerCase())
      )
      .slice(0, 8) // Limitar a 8 resultados
      .map(product => ({
        id: product.id,
        name: product.name,
        category: product.category.name,
        price: product.price,
        image: product.images[0],
        slug: product.slug
      }));

    return filtered;
  }, [debouncedQuery]);

  // Resetar índice selecionado quando os resultados mudarem
  useEffect(() => {
    setSelectedIndex(-1);
  }, [searchResults]);

  // Fechar dropdown quando clicar fora
  useEffect(() => {
    const handleClickOutside = () => {
      setIsOpen(false);
      setSelectedIndex(-1);
    };

    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen]);

  const handleInputChange = (value: string) => {
    setQuery(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || searchResults.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : searchResults.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        // Remover foco do input para permitir scroll sem teclado móvel
        const active = document.activeElement as HTMLElement | null;
        if (active && typeof active.blur === 'function') {
          active.blur();
        }
        if (selectedIndex >= 0) {
          const selected = searchResults[selectedIndex];
          window.location.href = `/produto/${selected.slug}`;
        } else if (searchResults.length > 0) {
          // Se não há seleção, ir para o primeiro resultado
          window.location.href = `/produto/${searchResults[0].slug}`;
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const selectResult = (result: SearchResult) => {
    setQuery(result.name);
    setIsOpen(false);
    setSelectedIndex(-1);
    const active = document.activeElement as HTMLElement | null;
    if (active && typeof active.blur === 'function') {
      active.blur();
    }
  };

  const clearSearch = () => {
    setQuery('');
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  return {
    query,
    searchResults,
    isOpen,
    selectedIndex,
    handleInputChange,
    handleKeyDown,
    selectResult,
    clearSearch,
    setIsOpen
  };
}
