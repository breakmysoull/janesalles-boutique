import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Phone, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Footer() {
  return (
    <footer className="bg-gradient-card border-t mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-primary">UauFashion</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Moda evangélica em tamanhos especiais. Vestindo mulheres de fé com elegância e conforto do 44 ao 60+.
            </p>
            <div className="flex space-x-3">
              <Button variant="ghost" size="icon" className="hover:bg-primary hover:text-primary-foreground">
                <Facebook className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-primary hover:text-primary-foreground">
                <Instagram className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-primary hover:text-primary-foreground">
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">Links Rápidos</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/sobre" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link to="/catalogo" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Catálogo
                </Link>
              </li>
              <li>
                <Link to="/guia-de-medidas" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Guia de Medidas
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Blog de Moda
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-bold text-lg mb-4">Atendimento</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/faq" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Perguntas Frequentes
                </Link>
              </li>
              <li>
                <Link to="/politica-de-privacidade" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link to="/termos-de-uso" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link to="/trocas-e-devolucoes" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Trocas e Devoluções
                </Link>
              </li>
              <li>
                <Link to="/frete-e-entrega" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Frete e Entrega
                </Link>
              </li>
              <li>
                <Link to="/contato" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Fale Conosco
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-lg mb-4">Newsletter</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Receba novidades e ofertas exclusivas!
            </p>
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="Seu e-mail"
                className="w-full"
              />
              <Button className="w-full bg-gradient-primary hover:opacity-90">
                Inscrever-se
              </Button>
            </div>
          </div>
        </div>

        {/* Brand Logo */}
        <div className="mt-8 flex justify-center">
          <div className="w-32 h-32 rounded-full overflow-hidden border border-border bg-background shadow-sm flex items-center justify-center">
            <img
              src="/logo/fundotransparente.png"
              alt="UauFashion – logomarca"
              className="w-full h-full object-contain p-2"
            />
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-8 pt-8 border-t">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-primary" />
              <span>(11) 9 1234-5678</span>
            </div>
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-primary" />
              <span>contato@gospelplussize.com.br</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span>São Paulo, SP</span>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 Uau Fashion. Todos os direitos reservados.
          </p>
          <p className="text-xs text-muted-foreground mt-2 flex items-center justify-center gap-1">
            Feito com <Heart className="h-3 w-3 text-primary fill-primary" /> para mulheres de fé
          </p>
        </div>
      </div>
    </footer>
  );
}
