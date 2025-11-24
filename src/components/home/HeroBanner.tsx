import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronRight, Sparkles } from 'lucide-react';

export function HeroBanner() {
  return (
    <section className="relative bg-gradient-hero min-h-[500px] lg:min-h-[600px] flex items-center overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-40 h-40 bg-primary rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-60 h-60 bg-accent rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Content */}
          <div className="text-center lg:text-left space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 bg-secondary/50 backdrop-blur-sm px-4 py-2 rounded-full">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Nova Coleção Outono/Inverno</span>
            </div>
            
            <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
              Moda <span className="text-primary">UauFashion</span> em
              <br />
              Tamanhos <span className="bg-gradient-primary bg-clip-text text-transparent">Especiais</span>
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-lg">
              Vista-se com elegância e modéstia. Roupas confortáveis e estilosas do 44 ao 60+, 
              especialmente pensadas para mulheres de fé.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button size="lg" className="bg-gradient-primary hover:opacity-90" asChild>
                <Link to="/catalogo">
                  Ver Coleção
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/catalogo?categoria=vestidos">
                  Vestidos
                </Link>
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-4 justify-center lg:justify-start text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="text-primary">✓</span> Frete Grátis
              </div>
              <div className="flex items-center gap-2">
                <span className="text-primary">✓</span> Parcelamento em até 6x
              </div>
              <div className="flex items-center gap-2">
                <span className="text-primary">✓</span> Troca Garantida
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative hidden lg:block">
          <div className="relative w-full h-[500px] rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="/priscilla-du-preez-JGyRJlk3idE-unsplash.jpg"
              alt="Moda Gospel Plus Size"
              width={1200}
              height={800}
              loading="eager"
              decoding="async"
              fetchpriority="high"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
          </div>
            
            {/* Floating Card */}
            <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-lg shadow-xl animate-scale-in">
              <p className="text-2xl font-bold text-primary">30% OFF</p>
              <p className="text-sm text-muted-foreground">Na primeira compra</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
