import { PageLayout } from '@/components/layout/PageLayout';
import { Heart, Users, Award, Shield } from 'lucide-react';

const Sobre = () => {
  const valores = [
    {
      icon: Award,
      title: "Qualidade em primeiro lugar",
      description: "Trabalhamos apenas com os melhores tecidos e acabamentos"
    },
    {
      icon: Heart,
      title: "Atendimento personalizado",
      description: "Cada cliente é única e merece um atendimento especial"
    },
    {
      icon: Users,
      title: "Respeito à diversidade",
      description: "Celebramos a beleza em todos os tamanhos e formas"
    },
    {
      icon: Shield,
      title: "Moda com propósito",
      description: "Roupas que respeitam seus valores e crenças"
    }
  ];

  return (
    <PageLayout>
      <div className="space-y-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Sobre Nós</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Conheça nossa história e missão
          </p>
        </div>
        {/* Nossa História */}
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Nossa História</h2>
            <div className="space-y-4 text-lg text-muted-foreground">
              <p>
                A UauFashion nasceu do sonho de vestir mulheres de fé com elegância e conforto. 
                Especializados em moda evangélica plus size, oferecemos peças que valorizam a beleza feminina 
                em todos os tamanhos.
              </p>
              <p>
                Fundada em 2020, nossa empresa surgiu da necessidade de oferecer roupas modernas, 
                elegantes e adequadas aos valores cristãos para mulheres que usam tamanhos do 44 ao 60+.
              </p>
              <p>
                Hoje, somos referência em moda evangélica plus size, atendendo milhares de mulheres 
                em todo o Brasil com carinho, respeito e dedicação.
              </p>
            </div>
          </div>
          <div className="order-first lg:order-last">
            <img 
              src="/caio-coelho-xFmXLq_KJxg-unsplash.jpg" 
              alt="Nossa loja"
              className="w-full h-80 object-cover rounded-lg shadow-lg"
            />
          </div>
        </div>

        {/* Nossa Missão */}
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <img 
              src="/tobias-van-schneider-DjCo6_Rr4nE-unsplash.jpg" 
              alt="Nossa missão"
              className="w-full h-80 object-cover rounded-lg shadow-lg"
            />
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-6">Nossa Missão</h2>
            <div className="space-y-4 text-lg text-muted-foreground">
              <p>
                Vestir mulheres de fé com elegância e conforto do 44 ao 60+, 
                oferecendo peças que respeitem seus valores e realcem sua beleza natural.
              </p>
              <p>
                Acreditamos que toda mulher merece se sentir linda, confiante e confortável 
                com suas roupas, independentemente do seu tamanho.
              </p>
            </div>
          </div>
        </div>

        {/* Nossos Valores */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Nossos Valores</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Os princípios que guiam nossa empresa e nosso relacionamento com você
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {valores.map((valor, index) => (
              <div key={index} className="bg-card p-6 rounded-lg border text-center">
                <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <valor.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-bold mb-2">{valor.title}</h3>
                <p className="text-sm text-muted-foreground">{valor.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Compromisso */}
        <div className="bg-gradient-card p-8 rounded-lg text-center">
          <h2 className="text-2xl font-bold mb-4">Nosso Compromisso com Você</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-6">
            Estamos comprometidas em oferecer não apenas roupas bonitas, mas uma experiência 
            completa de compra que valorize você como mulher e como filha de Deus.
          </p>
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div>
              <h3 className="font-semibold mb-2">Qualidade Garantida</h3>
              <p className="text-sm text-muted-foreground">
                Tecidos selecionados e acabamento impecável
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Atendimento Personalizado</h3>
              <p className="text-sm text-muted-foreground">
                Consultoria de moda e suporte em todas as etapas
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Entrega Rápida</h3>
              <p className="text-sm text-muted-foreground">
                Frete grátis acima de R$ 299 para todo o Brasil
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Sobre;
