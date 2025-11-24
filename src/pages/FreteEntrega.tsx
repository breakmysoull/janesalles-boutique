import { PageLayout } from '@/components/layout/PageLayout';

const FreteEntrega = () => {
  return (
    <PageLayout title="Frete e Entrega" description="Informações sobre entrega">
      <div className="max-w-4xl mx-auto prose prose-lg">
        <h2>Frete Grátis</h2>
        <p>
          Oferecemos frete grátis para todo o Brasil em compras acima de R$ 299,00.
        </p>

        <h2>Prazo de entrega</h2>
        <div className="bg-card p-6 rounded-lg not-prose">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-bold">Região Sudeste</h3>
              <p className="text-muted-foreground">3 a 5 dias úteis</p>
            </div>
            <div>
              <h3 className="font-bold">Região Sul</h3>
              <p className="text-muted-foreground">4 a 6 dias úteis</p>
            </div>
            <div>
              <h3 className="font-bold">Região Nordeste</h3>
              <p className="text-muted-foreground">5 a 8 dias úteis</p>
            </div>
            <div>
              <h3 className="font-bold">Região Norte e Centro-Oeste</h3>
              <p className="text-muted-foreground">6 a 10 dias úteis</p>
            </div>
          </div>
        </div>

        <h2>Calculadora de frete</h2>
        <p>
          O valor do frete é calculado no checkout com base no seu CEP e peso dos produtos.
        </p>

        <h2>Acompanhamento do pedido</h2>
        <p>
          Após o envio, você receberá um código de rastreamento por email para acompanhar 
          sua encomenda em tempo real.
        </p>

        <h2>Produtos em falta</h2>
        <p>
          Caso algum produto esteja em falta, entraremos em contato em até 24 horas para 
          informar o prazo de reposição ou oferecer alternativas.
        </p>
      </div>
    </PageLayout>
  );
};

export default FreteEntrega;
