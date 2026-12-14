export type GuideWidget = "mcmv-bands" | "financing-simulator-cta" | "mcmv-simulator-cta";

export type GuideSection = {
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
  widget?: GuideWidget;
};

export type GuideLevel = "iniciante" | "intermediario";

export type Guide = {
  slug: string;
  title: string;
  summary: string;
  level: GuideLevel;
  readingMinutes: number;
  sections: readonly GuideSection[];
};

export const GUIDES: readonly Guide[] = [
  {
    slug: "primeiros-passos",
    title: "Primeiros passos: quanto eu posso pagar?",
    summary: "Antes de escolher o imóvel, descubra o tamanho da parcela que cabe no seu bolso e quanto guardar.",
    level: "iniciante",
    readingMinutes: 4,
    sections: [
      {
        heading: "A regra dos 30%",
        paragraphs: [
          "Os bancos costumam limitar a parcela do financiamento a cerca de 30% da renda bruta da família. Se vocês ganham juntos R$ 8.000 por mês, a parcela inicial tende a ficar perto de R$ 2.400.",
          "É possível somar a renda de cônjuge, companheiro ou parentes que vão comprar junto. Todos entram no contrato e assumem a dívida.",
        ],
      },
      {
        heading: "Guarde mais do que a entrada",
        paragraphs: [
          "Além da entrada, a compra tem custos que pegam muita gente de surpresa: ITBI, registro em cartório, avaliação do banco, mudança e móveis. Uma boa referência é reservar de 4% a 6% do valor do imóvel só para isso, além de manter uma reserva de emergência.",
        ],
      },
      {
        heading: "Defina o que você procura",
        paragraphs: ["Responder a estas perguntas cedo economiza tempo e dinheiro:"],
        bullets: [
          "Imóvel novo, usado ou na planta? Na planta a entrada é parcelada, mas você espera a obra.",
          "Quais bairros cabem na sua rotina e no seu orçamento?",
          "Quantos quartos e vagas você realmente precisa nos próximos anos?",
          "Você se enquadra no Minha Casa, Minha Vida?",
        ],
      },
      {
        heading: "Simule antes de visitar",
        paragraphs: [
          "Simule em mais de um banco e compare pelo CET (custo efetivo total), não só pela taxa de juros. Use o simulador do HomeKey para entender como a parcela muda com prazo, entrada e sistema de amortização.",
        ],
        widget: "financing-simulator-cta",
      },
    ],
  },
  {
    slug: "entrada-e-fgts",
    title: "Entrada e uso do FGTS",
    summary: "Quanto de entrada os bancos pedem e como o FGTS pode ajudar na compra.",
    level: "iniciante",
    readingMinutes: 5,
    sections: [
      {
        heading: "O que é a entrada",
        paragraphs: [
          "Entrada é a parte do preço que você paga com recursos próprios. O resto vem do financiamento. Em geral os bancos financiam de 70% a 80% do valor do imóvel, então a entrada costuma ficar entre 20% e 30%.",
          "Atenção: o banco calcula o limite sobre o menor valor entre o preço de compra e a avaliação feita pelo engenheiro dele. Se a avaliação vier abaixo do preço, a entrada aumenta.",
        ],
      },
      {
        heading: "Como o FGTS pode ser usado",
        paragraphs: ["O saldo do FGTS pode compor a entrada, amortizar o saldo devedor, quitar o financiamento ou pagar parte das parcelas. As regras gerais exigem:"],
        bullets: [
          "Pelo menos 3 anos de trabalho com carteira assinada sob o regime do FGTS, somando todos os períodos.",
          "Não ter outro imóvel residencial na cidade onde mora, trabalha ou onde fica o imóvel comprado.",
          "Não ter financiamento ativo no Sistema Financeiro de Habitação (SFH).",
          "O imóvel precisa ser residencial, urbano, para sua moradia e dentro do teto do SFH vigente.",
        ],
      },
      {
        heading: "Na planta a entrada é parcelada",
        paragraphs: [
          "Quando você compra na planta, a construtora parcela a entrada durante a obra: sinal, parcelas mensais, balões e a parcela das chaves. O restante costuma ser financiado no banco quando o prédio fica pronto.",
        ],
      },
    ],
  },
  {
    slug: "financiamento-sac-price",
    title: "Financiamento: SAC, Price e CET",
    summary: "Entenda por que duas parcelas com a mesma taxa podem ser tão diferentes.",
    level: "iniciante",
    readingMinutes: 6,
    sections: [
      {
        heading: "Tabela SAC",
        paragraphs: [
          "No Sistema de Amortização Constante você abate sempre o mesmo valor da dívida todo mês. Como os juros incidem sobre um saldo cada vez menor, a parcela começa mais alta e vai caindo. No total, paga-se menos juros.",
        ],
      },
      {
        heading: "Tabela Price",
        paragraphs: [
          "Na Price a parcela é fixa (antes de correções). No começo quase tudo é juro e pouco é amortização, por isso o saldo cai devagar. A primeira parcela é menor que na SAC, mas o total de juros é maior.",
        ],
      },
      {
        heading: "Compare pelo CET",
        paragraphs: ["O custo efetivo total soma tudo o que você paga além do valor emprestado:"],
        bullets: [
          "Juros do contrato.",
          "Seguro MIP (morte e invalidez permanente) e seguro DFI (danos físicos ao imóvel), obrigatórios.",
          "Taxa de administração mensal e tarifa de avaliação do imóvel.",
          "Correção do saldo pela TR ou por outro índice, conforme a linha de crédito.",
        ],
      },
      {
        heading: "Prazo e portabilidade",
        paragraphs: [
          "O prazo pode chegar a 420 meses (35 anos) em várias linhas, respeitando um limite de idade no fim do contrato. Depois de assinado, você pode levar a dívida para outro banco com juros menores pela portabilidade de crédito.",
        ],
        widget: "financing-simulator-cta",
      },
    ],
  },
  {
    slug: "amortizacao",
    title: "Amortização extra: reduzir prazo ou parcela?",
    summary: "Como pagar antecipadamente parte da dívida economiza juros e qual opção escolher.",
    level: "intermediario",
    readingMinutes: 4,
    sections: [
      {
        heading: "O que é amortizar",
        paragraphs: [
          "Amortizar é pagar uma parte do saldo devedor antes do prazo. Como os juros são calculados sobre o saldo, cada real amortizado deixa de render juros pelos anos restantes.",
        ],
      },
      {
        heading: "Reduzir prazo ou reduzir parcela",
        paragraphs: ["Ao amortizar, o banco pergunta o que fazer com o desconto:"],
        bullets: [
          "Reduzir o prazo: a parcela continua parecida e você termina de pagar antes. É a opção que mais economiza juros.",
          "Reduzir a parcela: o prazo continua igual e a parcela diminui. Economiza menos, mas alivia o orçamento todo mês.",
        ],
      },
      {
        heading: "Dicas práticas",
        paragraphs: [
          "Quanto mais cedo você amortiza, maior o efeito. O FGTS pode ser usado para amortizar em geral a cada dois anos. Registre cada amortização no HomeKey para acompanhar quantos meses e quantos reais você já economizou.",
        ],
      },
    ],
  },
  {
    slug: "comprando-na-planta",
    title: "Comprando na planta: sinal, balões, chaves e pós-chave",
    summary: "O vocabulário da construtora explicado, com os cuidados para não ter surpresa na entrega.",
    level: "iniciante",
    readingMinutes: 7,
    sections: [
      {
        heading: "As partes do pagamento",
        paragraphs: ["Um plano típico de construtora tem várias partes:"],
        bullets: [
          "Sinal ou ato: o primeiro pagamento, na assinatura da proposta.",
          "Mensais: parcelas pagas durante a obra.",
          "Balões ou intermediárias: parcelas maiores, geralmente semestrais ou anuais.",
          "Parcela das chaves: um valor maior na entrega do imóvel.",
          "Pós-chave: parcelas que continuam com a construtora depois da entrega, normalmente corrigidas por índice e com juros.",
          "Financiamento: o saldo restante, pago ao banco depois do habite-se.",
        ],
      },
      {
        heading: "INCC: a correção durante a obra",
        paragraphs: [
          "Durante a construção, o saldo devido à construtora é corrigido mensalmente pelo INCC, o índice da construção civil. Isso faz o valor a financiar crescer. Planeje uma folga e acompanhe a correção nos boletos.",
        ],
      },
      {
        heading: "Juros de obra",
        paragraphs: [
          "Se o financiamento for assinado ainda na planta (comum na Caixa), você paga a chamada taxa de evolução de obra: juros e encargos sobre o valor já liberado à construtora, sem amortizar a dívida. A amortização começa quando a obra termina.",
        ],
      },
      {
        heading: "Cuidados antes de assinar",
        paragraphs: ["Alguns pontos protegem você:"],
        bullets: [
          "Confira se a incorporação está registrada no cartório de imóveis.",
          "Pergunte se o empreendimento tem patrimônio de afetação.",
          "Veja o prazo de entrega e a tolerância de até 180 dias prevista em lei.",
          "Leia as regras de distrato (Lei 13.786/2018) antes de assinar.",
          "No decorado, os móveis costumam ser sob medida e menores. Meça os ambientes na planta e use o HomeKey para testar seus móveis.",
        ],
      },
    ],
  },
  {
    slug: "minha-casa-minha-vida",
    title: "Minha Casa, Minha Vida: quem pode participar",
    summary: "Faixas de renda, juros, subsídios e o caminho para entrar no programa.",
    level: "iniciante",
    readingMinutes: 6,
    sections: [
      {
        heading: "O que é o programa",
        paragraphs: [
          "O Minha Casa, Minha Vida é o programa habitacional do governo federal. Ele oferece juros menores que os de mercado e, nas faixas de menor renda, um subsídio que abate parte do valor do imóvel.",
        ],
      },
      {
        heading: "Faixas de renda",
        paragraphs: ["O enquadramento depende da renda bruta mensal da família (área urbana):"],
        widget: "mcmv-bands",
      },
      {
        heading: "Quem pode participar",
        paragraphs: ["Além da renda dentro das faixas, a família precisa atender aos requisitos gerais:"],
        bullets: [
          "Não ser dona de imóvel residencial.",
          "Não ter recebido benefício habitacional do governo federal antes.",
          "Não ter financiamento ativo no SFH.",
          "Ter 18 anos ou mais, ou ser emancipado.",
        ],
      },
      {
        heading: "Como entrar",
        paragraphs: [
          "Na Faixa 1, parte das moradias é destinada por inscrição na prefeitura ou em programas estaduais. Nas demais faixas, o caminho mais comum é escolher um imóvel enquadrado no programa e fazer a simulação e a análise de crédito na Caixa, no Banco do Brasil ou com um correspondente bancário.",
        ],
        widget: "mcmv-simulator-cta",
      },
    ],
  },
  {
    slug: "custos-alem-do-preco",
    title: "Custos além do preço do imóvel",
    summary: "ITBI, cartório, taxas e tudo o que entra na conta antes da mudança.",
    level: "iniciante",
    readingMinutes: 5,
    sections: [
      {
        heading: "Impostos e cartório",
        paragraphs: ["Esses custos aparecem em praticamente toda compra:"],
        bullets: [
          "ITBI: imposto municipal pago na transferência, em geral entre 2% e 3% do valor. Algumas cidades reduzem a alíquota na parte financiada pelo SFH ou no Minha Casa, Minha Vida.",
          "Registro na matrícula: obrigatório para o imóvel ficar no seu nome. O valor segue a tabela do cartório do seu estado.",
          "Escritura: no financiamento bancário o próprio contrato tem força de escritura pública, então você paga só o registro.",
          "Certidões do vendedor e do imóvel, além da tarifa de avaliação do banco.",
        ],
      },
      {
        heading: "Custos da mudança",
        paragraphs: ["Depois das chaves, a lista continua:"],
        bullets: [
          "Ligação de água, luz e gás e vistoria de entrega.",
          "Pintura, iluminação, cortinas, box e acabamentos que não vêm do construtor.",
          "Móveis planejados, eletrodomésticos e a mudança em si.",
          "Condomínio e IPTU, que passam a ser seus a partir da entrega das chaves.",
        ],
      },
      {
        heading: "Registre tudo",
        paragraphs: [
          "No HomeKey você lança esses gastos em categorias próprias e anexa os comprovantes. Assim sabe exatamente quanto a casa custou de verdade e quanto cada pessoa contribuiu.",
        ],
      },
    ],
  },
  {
    slug: "passo-a-passo",
    title: "Do sonho às chaves: o passo a passo da compra",
    summary: "A ordem das etapas, do planejamento ao registro do imóvel no seu nome.",
    level: "iniciante",
    readingMinutes: 4,
    sections: [
      {
        heading: "As etapas",
        paragraphs: ["A compra financiada costuma seguir esta ordem:"],
        bullets: [
          "1. Planejamento: orçamento, reserva e simulações.",
          "2. Análise de crédito no banco, com seus documentos de renda. A aprovação tem validade limitada.",
          "3. Escolha do imóvel e proposta ao vendedor ou à construtora.",
          "4. Documentação do imóvel e do vendedor, com certidões negativas.",
          "5. Avaliação do imóvel pelo engenheiro do banco.",
          "6. Assinatura do contrato de financiamento.",
          "7. Pagamento do ITBI e registro do contrato no cartório de imóveis.",
          "8. Liberação do dinheiro para o vendedor.",
          "9. Entrega das chaves, vistoria e mudança.",
        ],
      },
      {
        heading: "Organize cada etapa",
        paragraphs: [
          "Cadastre seu imóvel no HomeKey assim que fizer a proposta: lance o plano de pagamentos, o financiamento, os comprovantes e a planta. O assistente usa esses dados para responder às suas dúvidas com base no seu caso.",
        ],
      },
    ],
  },
];

export function findGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
