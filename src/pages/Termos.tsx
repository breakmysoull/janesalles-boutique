import { PageLayout } from '@/components/layout/PageLayout';
import { useDocumentMeta } from '@/hooks/use-document-meta';

const Termos = () => {
  useDocumentMeta({
    title: 'Termos de Uso – UauFashion',
    description: 'Leia os termos de uso da UauFashion. Regras para navegação, compras, conta e privacidade.',
    url: '/termos-de-uso',
    type: 'website',
    twitterCard: 'summary',
  });

  return (
    <PageLayout title="Termos de Uso">
      <div className="prose prose-sm max-w-none dark:prose-invert">
        <p>
          Bem-vinda(o) à UauFashion! Ao utilizar nosso site, você concorda com estes termos.
        </p>

        <h2>Conta e Cadastro</h2>
        <p>
          Você é responsável por manter suas credenciais de acesso seguras. Informações devem ser verdadeiras e atualizadas.
        </p>

        <h2>Compras e Pedidos</h2>
        <p>
          Preços e disponibilidade podem mudar sem aviso. Pedidos estão sujeitos à confirmação e às políticas de trocas e devoluções.
        </p>

        <h2>Pagamentos</h2>
        <p>
          Nosso sistema de pagamentos está em implementação. No momento, não realizamos cobranças online. Qualquer atualização será informada no checkout.
        </p>

        <h2>Conteúdo e Propriedade</h2>
        <p>
          Marcas, imagens e textos do site são de propriedade da UauFashion e não podem ser utilizados sem autorização.
        </p>

        <h2>Privacidade</h2>
        <p>
          Consulte nossa <a href="/politica-de-privacidade">Política de Privacidade</a> para entender a coleta e uso de dados.
        </p>

        <h2>Contato</h2>
        <p>
          Dúvidas sobre estes termos? Fale com a gente em <a href="/contato">Contato</a>.
        </p>
      </div>
    </PageLayout>
  );
};

export default Termos;

