import { PageLayout } from '@/components/layout/PageLayout';

const TrocasDevolucoes = () => {
  return (
    <PageLayout title="Trocas e Devoluções" description="Política de trocas e devoluções">
      <div className="max-w-4xl mx-auto prose prose-lg">
        <h2>Prazo para trocas e devoluções</h2>
        <p>
          Você tem até 30 dias a partir da data de recebimento do produto para solicitar troca ou devolução.
        </p>

        <h2>Condições para troca/devolução</h2>
        <ul>
          <li>O produto deve estar em perfeitas condições</li>
          <li>Etiquetas originais preservadas</li>
          <li>Nota fiscal ou comprovante de compra</li>
          <li>Embalagem original</li>
        </ul>

        <h2>Como solicitar</h2>
        <ol>
          <li>Entre em contato conosco através do WhatsApp ou email</li>
          <li>Informe o número do pedido e motivo da troca/devolução</li>
          <li>Aguarde nossas instruções para envio</li>
          <li>Envie o produto conforme orientações</li>
        </ol>

        <h2>Produtos que não podem ser trocados</h2>
        <ul>
          <li>Produtos íntimos (calcinhas, sutiãs)</li>
          <li>Produtos danificados pelo uso</li>
          <li>Produtos com sinais de uso</li>
        </ul>

        <h2>Reembolso</h2>
        <p>
          O reembolso será processado em até 7 dias úteis após recebermos o produto. 
          O valor será estornado na mesma forma de pagamento utilizada na compra.
        </p>
      </div>
    </PageLayout>
  );
};

export default TrocasDevolucoes;
