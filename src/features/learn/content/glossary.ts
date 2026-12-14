export type GlossaryEntry = {
  term: string;
  definition: string;
};

export const GLOSSARY: readonly GlossaryEntry[] = [
  { term: "Amortização", definition: "Parte da parcela que reduz a dívida. O restante da parcela são juros e encargos." },
  { term: "Avaliação", definition: "Laudo do engenheiro do banco que define quanto o imóvel vale para fins de financiamento." },
  { term: "Balão", definition: "Parcela maior e periódica (semestral ou anual) paga à construtora durante a obra. Também chamada de intermediária." },
  { term: "CET", definition: "Custo efetivo total: juros, seguros e taxas somados. É a melhor forma de comparar propostas." },
  { term: "DFI", definition: "Seguro de danos físicos ao imóvel, obrigatório no financiamento." },
  { term: "Entrada", definition: "Parte do preço paga com recursos próprios, sem financiamento." },
  { term: "FGTS", definition: "Fundo de Garantia do Tempo de Serviço. Pode ser usado na entrada, nas parcelas ou para amortizar." },
  { term: "Habite-se", definition: "Documento da prefeitura que atesta que a obra está pronta para morar." },
  { term: "INCC", definition: "Índice Nacional de Custo da Construção. Corrige o saldo devido à construtora durante a obra." },
  { term: "IPCA", definition: "Índice oficial de inflação. Usado em algumas linhas de financiamento e no pós-chave." },
  { term: "ITBI", definition: "Imposto municipal pago na transferência do imóvel." },
  { term: "Juros de obra", definition: "Encargos pagos ao banco enquanto a obra não termina, quando o financiamento é assinado na planta." },
  { term: "Matrícula", definition: "O registro do imóvel no cartório, onde consta quem é o dono e se há dívidas ou ônus." },
  { term: "MIP", definition: "Seguro por morte e invalidez permanente, obrigatório no financiamento." },
  { term: "Parcela das chaves", definition: "Pagamento à construtora no momento da entrega do imóvel." },
  { term: "Portabilidade", definition: "Transferência do financiamento para outro banco com condições melhores." },
  { term: "Pós-chave", definition: "Parcelas que continuam sendo pagas à construtora depois da entrega das chaves." },
  { term: "Price", definition: "Sistema de amortização com parcelas fixas. Começa menor, mas paga mais juros no total." },
  { term: "SAC", definition: "Sistema de amortização constante. Parcelas começam maiores e diminuem; paga menos juros." },
  { term: "Saldo devedor", definition: "Quanto ainda falta pagar da dívida em determinado momento." },
  { term: "SFH", definition: "Sistema Financeiro de Habitação, que permite usar FGTS e tem regras e teto de valor próprios." },
  { term: "Sinal", definition: "Primeiro pagamento na compra, feito na assinatura da proposta ou do contrato." },
  { term: "TR", definition: "Taxa Referencial, usada para corrigir o saldo devedor em muitos contratos." },
];
