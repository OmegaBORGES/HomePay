import { BookOpen, Calculator, Clock, Landmark } from "lucide-react";
import { Link } from "react-router";
import { Badge, PageHeader } from "@/components/ui/display.tsx";
import { GLOSSARY } from "./content/glossary.ts";
import { GUIDES, type GuideLevel } from "./content/guides.ts";

const LEVEL_LABELS: Record<GuideLevel, string> = {
  iniciante: "Para iniciantes",
  intermediario: "Intermediário",
};

function SimulatorShortcuts() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Link
        to="/simuladores/financiamento"
        className="flex items-start gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 transition hover:border-brand-500"
      >
        <Calculator className="mt-1 size-6 text-brand-700" />
        <div>
          <h2 className="font-semibold text-stone-900">Simulador de financiamento</h2>
          <p className="mt-1 text-sm text-stone-600">Compare SAC e Price, veja o total de juros e o efeito de amortizar.</p>
        </div>
      </Link>
      <Link
        to="/simuladores/minha-casa-minha-vida"
        className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 transition hover:border-amber-500"
      >
        <Landmark className="mt-1 size-6 text-amber-700" />
        <div>
          <h2 className="font-semibold text-stone-900">Posso entrar no Minha Casa, Minha Vida?</h2>
          <p className="mt-1 text-sm text-stone-600">Descubra sua faixa, os juros e o subsídio em um minuto.</p>
        </div>
      </Link>
    </div>
  );
}

function GuideCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {GUIDES.map((guide) => (
        <Link
          key={guide.slug}
          to={`/aprender/${guide.slug}`}
          className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between gap-2">
            <Badge tone={guide.level === "iniciante" ? "brand" : "neutral"}>{LEVEL_LABELS[guide.level]}</Badge>
            <span className="flex items-center gap-1 text-xs text-stone-500">
              <Clock className="size-3.5" /> {guide.readingMinutes} min
            </span>
          </div>
          <h3 className="font-semibold text-stone-900">{guide.title}</h3>
          <p className="text-sm text-stone-500">{guide.summary}</p>
        </Link>
      ))}
    </div>
  );
}

function Glossary() {
  return (
    <section aria-labelledby="glossario" className="rounded-2xl border border-stone-200 bg-white p-6">
      <h2 id="glossario" className="mb-4 flex items-center gap-2 text-lg font-semibold">
        <BookOpen className="size-5 text-brand-700" /> Glossário
      </h2>
      <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        {GLOSSARY.map((entry) => (
          <div key={entry.term}>
            <dt className="font-medium text-stone-900">{entry.term}</dt>
            <dd className="text-sm text-stone-600">{entry.definition}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function LearnPage() {
  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        title="Aprenda a comprar seu imóvel"
        description="Guias curtos, em linguagem simples, para quem está começando do zero — e uma revisão rápida para quem já entende do assunto."
      />
      <SimulatorShortcuts />
      <GuideCards />
      <Glossary />
    </div>
  );
}
