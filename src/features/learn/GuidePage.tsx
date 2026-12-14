import { ArrowLeft, Calculator, Landmark } from "lucide-react";
import { Link, useParams } from "react-router";
import { ButtonLink } from "@/components/ui/Button.tsx";
import { NotFoundPage } from "@/app/RouteError.tsx";
import { McmvBandsTable } from "./McmvBandsTable.tsx";
import { GUIDES, findGuide, type GuideSection, type GuideWidget } from "./content/guides.ts";

function GuideWidgetView({ widget }: { widget: GuideWidget }) {
  if (widget === "mcmv-bands") {
    return <McmvBandsTable />;
  }
  if (widget === "mcmv-simulator-cta") {
    return (
      <ButtonLink to="/simuladores/minha-casa-minha-vida" icon={<Landmark className="size-4" />}>
        Verificar se eu me enquadro
      </ButtonLink>
    );
  }
  return (
    <ButtonLink to="/simuladores/financiamento" icon={<Calculator className="size-4" />}>
      Abrir o simulador de financiamento
    </ButtonLink>
  );
}

function GuideSectionView({ section }: { section: GuideSection }) {
  return (
    <section>
      <h2>{section.heading}</h2>
      {section.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {section.bullets ? (
        <ul>
          {section.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      ) : null}
      {section.widget ? (
        <div className="not-prose mb-4">
          <GuideWidgetView widget={section.widget} />
        </div>
      ) : null}
    </section>
  );
}

export function GuidePage() {
  const { guideSlug = "" } = useParams();
  const guide = findGuide(guideSlug);
  if (!guide) {
    return <NotFoundPage />;
  }
  const otherGuides = GUIDES.filter((candidate) => candidate.slug !== guide.slug).slice(0, 3);
  return (
    <article className="mx-auto max-w-3xl">
      <Link to="/aprender" className="mb-6 inline-flex items-center gap-1 text-sm text-brand-700 hover:underline">
        <ArrowLeft className="size-4" /> Todos os guias
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight text-stone-900">{guide.title}</h1>
      <p className="mt-2 text-lg text-stone-500">{guide.summary}</p>
      <div className="prose-guide mt-6">
        {guide.sections.map((section) => (
          <GuideSectionView key={section.heading} section={section} />
        ))}
      </div>
      <aside className="mt-12 border-t border-stone-200 pt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">Continue aprendendo</h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {otherGuides.map((other) => (
            <li key={other.slug}>
              <Link to={`/aprender/${other.slug}`} className="block rounded-xl border border-stone-200 bg-white p-4 text-sm font-medium hover:border-brand-500">
                {other.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </article>
  );
}
