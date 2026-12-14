import { Armchair, BookOpen, Calculator, Film, HeartHandshake, Home, MessageCircle, Receipt, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { ButtonLink } from "@/components/ui/Button.tsx";
import { useAuth } from "@/features/auth/auth-context.ts";

type Feature = { icon: ReactNode; title: string; description: string; to: string };

const BEGINNER_FEATURES: Feature[] = [
  { icon: <BookOpen className="size-5" />, title: "Guias sem economês", description: "Entrada, FGTS, SAC x Price, comprar na planta e custos escondidos.", to: "/aprender" },
  { icon: <Calculator className="size-5" />, title: "Simulador de financiamento", description: "Compare SAC e Price e veja o efeito de amortizar.", to: "/simuladores/financiamento" },
  { icon: <HeartHandshake className="size-5" />, title: "Minha Casa Minha Vida", description: "Descubra sua faixa, os juros e se há subsídio.", to: "/simuladores/minha-casa-minha-vida" },
  { icon: <MessageCircle className="size-5" />, title: "Assistente", description: "Pergunte o que quiser sobre comprar um imóvel.", to: "/assistente" },
];

const OWNER_FEATURES: Feature[] = [
  { icon: <Receipt className="size-5" />, title: "Pagamentos e comprovantes", description: "Sinal, mensais, balões, chaves, pós-chave e financiamento — com leitura automática de comprovantes.", to: "/imoveis" },
  { icon: <Users className="size-5" />, title: "Sozinho ou a dois", description: "Veja quanto cada pessoa contribuiu, mês a mês.", to: "/imoveis" },
  { icon: <Armchair className="size-5" />, title: "Planta e móveis", description: "Importe a planta e peça sugestões de móveis em uma conversa.", to: "/imoveis" },
  { icon: <Film className="size-5" />, title: "3D e vídeo do decorado", description: "Visualize o layout em 3D e guarde os vídeos do imóvel.", to: "/imoveis" },
];

function FeatureGrid({ features }: { features: Feature[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {features.map((feature) => (
        <li key={feature.title}>
          <Link to={feature.to} className="flex h-full gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-colors hover:border-brand-300">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">{feature.icon}</span>
            <span>
              <span className="block font-semibold text-stone-900">{feature.title}</span>
              <span className="mt-1 block text-sm text-stone-600">{feature.description}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function HomePage() {
  const { user } = useAuth();
  return (
    <div className="flex flex-col gap-14 py-6">
      <section className="flex flex-col items-start gap-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800">
          <Home className="size-4" /> Tudo sobre a sua casa, em um só lugar
        </span>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-stone-900 md:text-5xl">Do primeiro sonho às chaves — e depois delas.</h1>
        <p className="max-w-2xl text-lg text-stone-600">
          O HomeKey explica como comprar um imóvel do zero, simula financiamento e Minha Casa Minha Vida e organiza cada pagamento, comprovante, planta e vídeo do seu imóvel.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to={user ? "/imoveis" : "/entrar"}>{user ? "Ir para meus imóveis" : "Criar conta grátis"}</ButtonLink>
          <ButtonLink to="/aprender/primeiros-passos" variant="secondary">
            Nunca comprei um imóvel
          </ButtonLink>
        </div>
      </section>
      <section className="grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-stone-900">Estou começando</h2>
          <FeatureGrid features={BEGINNER_FEATURES} />
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-stone-900">Já comprei ou estou comprando</h2>
          <FeatureGrid features={OWNER_FEATURES} />
        </div>
      </section>
    </div>
  );
}
