import { Link } from 'react-router-dom';
import { SearchResult } from '@/hooks/use-search';
import { cn } from '@/lib/utils';
import { useScrollToTop } from '@/hooks/use-scroll-to-top';

interface SearchDropdownProps {
  results: SearchResult[];
  isOpen: boolean;
  selectedIndex: number;
  onSelect: (result: SearchResult) => void;
  className?: string;
}

export function SearchDropdown({ 
  results, 
  isOpen, 
  selectedIndex, 
  onSelect,
  className 
}: SearchDropdownProps) {
  const scrollToTop = useScrollToTop();
  
  if (!isOpen || results.length === 0) return null;

  return (
    <div
      role="listbox"
      aria-label="Resultados da busca"
      aria-activedescendant={results[selectedIndex] ? `search-option-${results[selectedIndex].id}` : undefined}
      className={cn(
      "absolute top-full left-0 right-0 z-50 mt-1 bg-background border border-border rounded-md shadow-lg max-h-96 overflow-y-auto",
      className
    )}
    >
      <div className="p-2">
        <div className="text-xs text-muted-foreground mb-2 px-2">
          {results.length} produto{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''}
        </div>
        {results.map((result, index) => (
          <Link
            key={result.id}
            to={`/produto/${result.slug}`}
            id={`search-option-${result.id}`}
            role="option"
            aria-selected={selectedIndex === index}
            onMouseDown={(e) => {
              // Evita que o input perca o foco antes do click
              e.preventDefault();
            }}
            onClick={() => {
              onSelect(result);
              const active = document.activeElement as HTMLElement | null;
              if (active && typeof active.blur === 'function') {
                active.blur();
              }
              scrollToTop();
            }}
            className={cn(
              "flex items-center gap-3 p-2 rounded-md hover:bg-accent transition-colors",
              selectedIndex === index && "bg-accent"
            )}
          >
            <div className="w-12 h-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
              <img 
                src={result.image} 
                alt={result.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/placeholder.svg';
                }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">
                {result.name}
              </div>
              <div className="text-xs text-muted-foreground">
                {result.category}
              </div>
              <div className="text-sm font-semibold text-primary">
                R$ {result.price.toFixed(2).replace('.', ',')}
              </div>
            </div>
          </Link>
        ))}
      </div>
      <div className="border-t border-border p-2">
        <Link 
          to={`/catalogo?busca=${encodeURIComponent(results[0]?.name.split(' ')[0] || '')}`}
          className="block text-center text-sm text-primary hover:text-primary/80 transition-colors py-1"
          onMouseDown={(e) => {
            e.preventDefault();
          }}
          onClick={() => {
            const active = document.activeElement as HTMLElement | null;
            if (active && typeof active.blur === 'function') {
              active.blur();
            }
            scrollToTop();
          }}
        >
          Ver todos os resultados
        </Link>
      </div>
    </div>
  );
}
