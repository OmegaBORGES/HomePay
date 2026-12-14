import { PageHeader } from "@/components/ui/display.tsx";
import { usePropertyOutlet } from "@/features/properties/property-outlet.ts";
import { ChatPanel } from "./ChatPanel.tsx";

const GENERAL_SUGGESTIONS = [
  "Nunca comprei imóvel. Por onde começo?",
  "Qual a diferença entre SAC e Price?",
  "Com renda de R$ 4.500, eu me encaixo no Minha Casa Minha Vida?",
  "Posso usar o FGTS na entrada?",
  "O que é pós-chave e balão?",
];

const PROPERTY_SUGGESTIONS = [
  "Como está o andamento dos meus pagamentos?",
  "Vale a pena amortizar reduzindo prazo ou parcela?",
  "Quanto falta pagar até as chaves?",
  "Quem contribuiu mais até agora?",
];

export function AssistantPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Assistente HomeKey"
        description="Tire dúvidas sobre compra de imóvel em linguagem simples: financiamento, entrada, FGTS, documentação e Minha Casa Minha Vida."
      />
      <ChatPanel
        propertyId={null}
        suggestions={GENERAL_SUGGESTIONS}
        intro="Pergunte qualquer coisa sobre comprar um imóvel. Para perguntas sobre os números do seu imóvel, use o assistente dentro dele."
      />
    </div>
  );
}

export function PropertyAssistantPage() {
  const { property } = usePropertyOutlet();
  return (
    <ChatPanel
      key={property.id}
      propertyId={property.id}
      suggestions={PROPERTY_SUGGESTIONS}
      intro={`O assistente conhece a configuração, o plano de pagamento, o financiamento e os pagamentos de "${property.name}".`}
    />
  );
}
