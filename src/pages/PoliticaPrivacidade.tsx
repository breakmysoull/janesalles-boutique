import { PageLayout } from '@/components/layout/PageLayout';

const PoliticaPrivacidade = () => {
  return (
    <PageLayout title="Política de Privacidade" description="Como protegemos seus dados">
      <div className="max-w-4xl mx-auto prose prose-lg">
        <h2>1. Informações que coletamos</h2>
        <p>
          Coletamos informações que você nos fornece diretamente, como nome, email, endereço e telefone 
          quando você se cadastra ou faz uma compra.
        </p>

        <h2>2. Como usamos suas informações</h2>
        <p>
          Usamos suas informações para processar pedidos, enviar produtos, comunicar sobre seu pedido 
          e melhorar nossos serviços.
        </p>

        <h2>3. Compartilhamento de dados</h2>
        <p>
          Não vendemos, alugamos ou compartilhamos suas informações pessoais com terceiros, exceto 
          quando necessário para processar seu pedido.
        </p>

        <h2>4. Segurança</h2>
        <p>
          Implementamos medidas de segurança para proteger suas informações pessoais contra acesso, 
          alteração, divulgação ou destruição não autorizada.
        </p>

        <h2>5. Contato</h2>
        <p>
          Se você tiver dúvidas sobre esta política, entre em contato conosco através do nosso 
          formulário de contato.
        </p>
      </div>
    </PageLayout>
  );
};

export default PoliticaPrivacidade;
