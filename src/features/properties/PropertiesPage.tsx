import { Building2, Home, MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/Button.tsx";
import { Badge, PageHeader } from "@/components/ui/display.tsx";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { pricePerSquareMeter } from "@/domain/property-summary.ts";
import { formatCurrency, formatDate } from "@/lib/format.ts";
import type { PropertyRow } from "@shared/database.types.ts";
import { NewPropertyModal } from "./NewPropertyModal.tsx";
import { PROPERTY_KIND_LABELS, PROPERTY_STAGE_LABELS } from "./property-labels.ts";
import { useProperties } from "./property-queries.ts";

function PropertyCard({ property }: { property: PropertyRow }) {
  const pricePerM2 = pricePerSquareMeter(property.total_price, property.private_area_m2);
  const Icon = property.kind === "casa" ? Home : Building2;
  return (
    <Link
      to={`/imoveis/${property.id}`}
      className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Icon className="size-5" />
        </span>
        <Badge tone="brand">{PROPERTY_STAGE_LABELS[property.stage]}</Badge>
      </div>
      <div>
        <h2 className="font-semibold text-stone-900">{property.name}</h2>
        <p className="text-sm text-stone-500">
          {PROPERTY_KIND_LABELS[property.kind]}
          {property.private_area_m2 ? ` · ${property.private_area_m2} m²` : ""}
        </p>
      </div>
      {property.address ? (
        <p className="flex items-center gap-1 text-xs text-stone-500">
          <MapPin className="size-3.5" /> {property.address}
        </p>
      ) : null}
      <dl className="tabular grid grid-cols-2 gap-2 border-t border-stone-100 pt-3 text-sm">
        <div>
          <dt className="text-xs text-stone-500">Valor</dt>
          <dd className="font-medium">{formatCurrency(property.total_price)}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">{pricePerM2 ? "Por m²" : "Chaves"}</dt>
          <dd className="font-medium">{pricePerM2 ? formatCurrency(pricePerM2) : formatDate(property.keys_date)}</dd>
        </div>
      </dl>
    </Link>
  );
}

export function PropertiesPage() {
  const [isCreating, setIsCreating] = useState(false);
  const properties = useProperties();

  return (
    <div>
      <PageHeader
        title="Meus imóveis"
        description="Cada imóvel guarda o plano de pagamentos, o financiamento, os comprovantes, a planta e os móveis."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setIsCreating(true)}>
            Cadastrar imóvel
          </Button>
        }
      />
      {properties.isPending ? <LoadingState /> : null}
      {properties.error ? <Alert tone="error">{errorMessageOf(properties.error)}</Alert> : null}
      {properties.data && properties.data.length === 0 ? (
        <EmptyState
          icon={<Home className="size-6" />}
          title="Cadastre seu primeiro imóvel"
          description="Pode ser o imóvel que você já comprou, o que está na planta ou até um que você ainda está pesquisando."
          action={<Button onClick={() => setIsCreating(true)}>Cadastrar imóvel</Button>}
        />
      ) : null}
      {properties.data && properties.data.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {properties.data.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : null}
      <NewPropertyModal isOpen={isCreating} onClose={() => setIsCreating(false)} />
    </div>
  );
}
