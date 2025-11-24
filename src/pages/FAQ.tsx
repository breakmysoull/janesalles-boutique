import { useState } from 'react';
import { ChevronDown, ChevronUp, Search, MessageCircle, Package, CreditCard, Truck, RefreshCw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'produtos' | 'pedidos' | 'pagamento' | 'entrega' | 'trocas' | 'conta';
}

const faqData: FAQItem[] = [
  // Produtos
  {
    id: '1',
    category: 'produtos',
    question: 'Como escolher o tamanho ideal?',
    answer: 'Recomendamos consultar nosso Guia de Medidas disponível em cada produto. Medimos todos os nossos produtos e fornecemos as medidas exatas. Em caso de dúvida, nossa equipe está disponível para ajudar via WhatsApp.'
  },
  {
    id: '2',
    category: 'produtos',
    question: 'Os produtos são fiéis às fotos?',
    answer: 'Sim! Todas as fotos são feitas com produtos reais. Pode haver pequenas variações de cor devido às configurações do monitor, mas trabalhamos para que as imagens sejam o mais fiéis possível ao produto real.'
  },
  {
    id: '3',
    category: 'produtos',
    question: 'Vocês têm loja física?',
    answer: 'Atualmente somos uma loja 100% online, o que nos permite oferecer preços mais competitivos e uma experiência de compra otimizada. Todos os produtos são enviados diretamente do nosso centro de distribuição.'
  },
  {
    id: '4',
    category: 'produtos',
    question: 'Como saber se um produto está em estoque?',
    answer: 'A disponibilidade é atualizada em tempo real no site. Se o produto estiver disponível para compra, significa que temos em estoque. Produtos em falta aparecem como "Indisponível".'
  },

  // Pedidos
  {
    id: '5',
    category: 'pedidos',
    question: 'Como faço um pedido?',
    answer: 'É muito simples! Escolha os produtos, adicione ao carrinho, preencha seus dados de entrega e pagamento, e finalize a compra. Você receberá um e-mail de confirmação com todos os detalhes.'
  },
  {
    id: '6',
    category: 'pedidos',
    question: 'Posso alterar ou cancelar meu pedido?',
    answer: 'Sim, mas apenas antes do produto ser enviado. Entre em contato conosco o mais rápido possível via WhatsApp ou e-mail. Após o envio, não é possível alterar o pedido.'
  },
  {
    id: '7',
    category: 'pedidos',
    question: 'Como acompanhar meu pedido?',
    answer: 'Após a confirmação do pagamento, você receberá um código de rastreamento por e-mail. Também pode acompanhar o status na área "Meus Pedidos" do site.'
  },
  {
    id: '8',
    category: 'pedidos',
    question: 'Não recebi o e-mail de confirmação, e agora?',
    answer: 'Verifique sua caixa de spam/lixo eletrônico. Se não encontrar, entre em contato conosco com os dados da compra que localizaremos seu pedido.'
  },

  // Pagamento
  {
    id: '9',
    category: 'pagamento',
    question: 'Quais formas de pagamento vocês aceitam?',
    answer: 'Aceitamos cartão de crédito (até 6x sem juros), cartão de débito, PIX e boleto bancário. O PIX tem aprovação instantânea!'
  },
  {
    id: '10',
    category: 'pagamento',
    question: 'O pagamento é seguro?',
    answer: 'Sim! Utilizamos as melhores tecnologias de segurança e criptografia. Seus dados são protegidos e não armazenamos informações de cartão.'
  },
  {
    id: '11',
    category: 'pagamento',
    question: 'Quando o pagamento é processado?',
    answer: 'PIX: aprovação instantânea. Cartão: até 2 dias úteis. Boleto: até 3 dias úteis após o pagamento. Você receberá confirmação por e-mail.'
  },
  {
    id: '12',
    category: 'pagamento',
    question: 'Posso parcelar sem juros?',
    answer: 'Sim! Oferecemos parcelamento em até 6x sem juros no cartão de crédito para compras acima de R$ 100.'
  },

  // Entrega
  {
    id: '13',
    category: 'entrega',
    question: 'Qual o prazo de entrega?',
    answer: 'O prazo varia conforme sua região: Sul/Sudeste: 3-7 dias úteis. Nordeste: 5-10 dias úteis. Norte/Centro-Oeste: 7-15 dias úteis. Frete grátis para compras acima de R$ 299!'
  },
  {
    id: '14',
    category: 'entrega',
    question: 'Como calcular o frete?',
    answer: 'Digite seu CEP na página do produto ou no carrinho. O valor e prazo serão calculados automaticamente com base nos Correios.'
  },
  {
    id: '15',
    category: 'entrega',
    question: 'Vocês entregam em todo o Brasil?',
    answer: 'Sim! Entregamos em todo território nacional via Correios. Algumas regiões remotas podem ter prazo estendido.'
  },
  {
    id: '16',
    category: 'entrega',
    question: 'E se eu não estiver em casa na entrega?',
    answer: 'Os Correios farão até 3 tentativas de entrega. Se não conseguirem, o produto ficará disponível para retirada na agência mais próxima por 30 dias.'
  },

  // Trocas e Devoluções
  {
    id: '17',
    category: 'trocas',
    question: 'Posso trocar ou devolver um produto?',
    answer: 'Sim! Você tem até 30 dias após o recebimento para solicitar troca ou devolução. O produto deve estar em perfeitas condições, com etiquetas e embalagem original.'
  },
  {
    id: '18',
    category: 'trocas',
    question: 'Como solicitar uma troca ou devolução?',
    answer: 'Entre em contato via WhatsApp ou e-mail informando o número do pedido e motivo. Nossa equipe te orientará sobre o processo e envio do produto.'
  },
  {
    id: '19',
    category: 'trocas',
    question: 'Quem paga o frete da devolução?',
    answer: 'Se o produto apresentar defeito ou erro nosso, nós pagamos. Se for desistência ou troca por tamanho, o frete fica por conta do cliente.'
  },
  {
    id: '20',
    category: 'trocas',
    question: 'Quando recebo o reembolso?',
    answer: 'Após recebermos e analisarmos o produto (até 7 dias úteis), o reembolso é processado na mesma forma de pagamento original em até 7 dias úteis.'
  },

  // Conta
  {
    id: '21',
    category: 'conta',
    question: 'Preciso criar uma conta para comprar?',
    answer: 'Não é obrigatório, mas recomendamos! Com uma conta você pode acompanhar pedidos, salvar endereços, criar lista de desejos e ter acesso a ofertas exclusivas.'
  },
  {
    id: '22',
    category: 'conta',
    question: 'Esqueci minha senha, como recuperar?',
    answer: 'Na página de login, clique em "Esqueci minha senha" e digite seu e-mail. Você receberá um link para criar uma nova senha.'
  },
  {
    id: '23',
    category: 'conta',
    question: 'Como alterar meus dados cadastrais?',
    answer: 'Acesse "Minha Conta" no menu superior, faça login e edite suas informações na seção "Dados Pessoais".'
  },
  {
    id: '24',
    category: 'conta',
    question: 'Vocês enviam newsletter?',
    answer: 'Sim! Enviamos novidades, promoções e lançamentos. Você pode se inscrever no rodapé do site ou desativar a qualquer momento nas configurações da conta.'
  }
];

const categories = [
  { id: 'produtos', name: 'Produtos', icon: Package, color: 'bg-blue-100 text-blue-800' },
  { id: 'pedidos', name: 'Pedidos', icon: MessageCircle, color: 'bg-green-100 text-green-800' },
  { id: 'pagamento', name: 'Pagamento', icon: CreditCard, color: 'bg-purple-100 text-purple-800' },
  { id: 'entrega', name: 'Entrega', icon: Truck, color: 'bg-orange-100 text-orange-800' },
  { id: 'trocas', name: 'Trocas', icon: RefreshCw, color: 'bg-red-100 text-red-800' },
  { id: 'conta', name: 'Conta', icon: MessageCircle, color: 'bg-gray-100 text-gray-800' }
];

export default function FAQ() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openItems, setOpenItems] = useState<string[]>([]);

  const toggleItem = (id: string) => {
    setOpenItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const filteredFAQs = faqData.filter(item => {
    const matchesSearch = searchTerm === '' || 
      item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === null || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-primary text-primary-foreground py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Perguntas Frequentes</h1>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Encontre respostas rápidas para as dúvidas mais comuns sobre nossos produtos e serviços
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Search and Filters */}
        <div className="mb-8">
          <div className="relative max-w-md mx-auto mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="search"
              placeholder="Buscar nas perguntas frequentes..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === null 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted hover:bg-muted/80'
              }`}
            >
              Todas
            </button>
            {categories.map(category => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category.id 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* FAQ Items */}
        <div className="max-w-4xl mx-auto">
          {filteredFAQs.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhuma pergunta encontrada</h3>
              <p className="text-muted-foreground">
                Tente ajustar sua busca ou entre em contato conosco
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFAQs.map(item => {
                const isOpen = openItems.includes(item.id);
                const category = categories.find(cat => cat.id === item.category);
                
                return (
                  <div key={item.id} className="border border-border rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleItem(item.id)}
                      className="w-full px-6 py-4 text-left hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            {category && (
                              <Badge variant="secondary" className={category.color}>
                                {category.name}
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-semibold text-foreground">
                            {item.question}
                          </h3>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0 ml-4" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0 ml-4" />
                        )}
                      </div>
                    </button>
                    
                    {isOpen && (
                      <div className="px-6 pb-4">
                        <div className="pt-2 border-t border-border">
                          <p className="text-muted-foreground leading-relaxed">
                            {item.answer}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Contact Section */}
        <div className="mt-16 text-center">
          <div className="bg-muted rounded-lg p-8 max-w-2xl mx-auto">
            <MessageCircle className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Não encontrou sua resposta?</h3>
            <p className="text-muted-foreground mb-6">
              Nossa equipe está pronta para ajudar! Entre em contato conosco.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="https://wa.me/5511999999999"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                WhatsApp
              </a>
              <a
                href="/contato"
                className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Formulário de Contato
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}