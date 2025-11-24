import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Phone, Mail, MapPin } from 'lucide-react';

const Contato = () => {
  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Fale Conosco</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Entre em contato conosco. Estamos aqui para ajudar!
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
        <div>
          <h2 className="text-2xl font-bold mb-6">Envie sua mensagem</h2>
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input placeholder="Seu nome" />
              <Input placeholder="Seu email" type="email" />
            </div>
            <Input placeholder="Telefone" />
            <Input placeholder="Assunto" />
            <Textarea placeholder="Sua mensagem" rows={6} />
            <Button className="w-full">Enviar mensagem</Button>
          </form>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-6">Informações de contato</h2>
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <Phone className="h-5 w-5 text-primary" />
              <span>(11) 9 1234-5678</span>
            </div>
            <div className="flex items-center space-x-3">
              <Mail className="h-5 w-5 text-primary" />
              <span>contato@gospelplussize.com.br</span>
            </div>
            <div className="flex items-center space-x-3">
              <MapPin className="h-5 w-5 text-primary" />
              <span>São Paulo, SP</span>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4">Horário de atendimento</h3>
            <div className="space-y-2 text-muted-foreground">
              <p>Segunda à Sexta: 9h às 18h</p>
              <p>Sábado: 9h às 14h</p>
              <p>Domingo: Fechado</p>
            </div>
          </div>

          <div className="mt-8">
            <img 
              src="/tobias-tullius-Fg15LdqpWrs-unsplash.jpg" 
              alt="Atendimento ao cliente"
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Contato;
