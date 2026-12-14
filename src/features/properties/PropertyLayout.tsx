import clsx from "clsx";
import {
  ArrowLeft,
  Box,
  CalendarClock,
  Film,
  LayoutDashboard,
  Map as FloorPlanIcon,
  MessageCircle,
  Receipt,
  Settings,
  Sofa,
  type LucideIcon,
} from "lucide-react";
import { Link, NavLink, Outlet, useParams } from "react-router";
import { Badge } from "@/components/ui/display.tsx";
import { Alert, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { useCurrentUser } from "@/features/auth/auth-context.ts";
import { PROPERTY_KIND_LABELS, PROPERTY_STAGE_LABELS } from "./property-labels.ts";
import type { PropertyOutletContext } from "./property-outlet.ts";
import { useMemberRole, useProperty } from "./property-queries.ts";

type PropertyTab = { to: string; label: string; icon: LucideIcon; end?: boolean };

const TABS: PropertyTab[] = [
  { to: ".", label: "Visão geral", icon: LayoutDashboard, end: true },
  { to: "configuracao", label: "Configuração", icon: Settings },
  { to: "plano", label: "Plano e financiamento", icon: CalendarClock },
  { to: "pagamentos", label: "Pagamentos", icon: Receipt },
  { to: "planta", label: "Planta", icon: FloorPlanIcon },
  { to: "moveis", label: "Móveis", icon: Sofa },
  { to: "3d", label: "3D", icon: Box },
  { to: "midia", label: "Vídeo e fotos", icon: Film },
  { to: "assistente", label: "Assistente", icon: MessageCircle },
];

function tabClasses({ isActive }: { isActive: boolean }): string {
  return clsx(
    "flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
    isActive ? "border-brand-700 text-brand-800" : "border-transparent text-stone-500 hover:text-stone-900",
  );
}

export function PropertyLayout() {
  const { propertyId = "" } = useParams();
  const user = useCurrentUser();
  const property = useProperty(propertyId);
  const role = useMemberRole(propertyId, user.id);

  if (property.isPending || role.isPending) {
    return <LoadingState label="Carregando imóvel..." />;
  }
  if (property.error) {
    return <Alert tone="error">{errorMessageOf(property.error)}</Alert>;
  }

  const outlet: PropertyOutletContext = {
    property: property.data,
    role: role.data ?? null,
    canEdit: role.data === "owner" || role.data === "editor",
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/imoveis" className="mb-3 inline-flex items-center gap-1 text-sm text-brand-700 hover:underline">
          <ArrowLeft className="size-4" /> Meus imóveis
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{property.data.name}</h1>
          <Badge tone="brand">{PROPERTY_STAGE_LABELS[property.data.stage]}</Badge>
          <Badge>{PROPERTY_KIND_LABELS[property.data.kind]}</Badge>
          {outlet.canEdit ? null : <Badge tone="warning">Somente leitura</Badge>}
        </div>
      </div>
      <nav aria-label="Seções do imóvel" className="-mx-4 flex overflow-x-auto border-b border-stone-200 px-4">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.end} className={tabClasses}>
            <tab.icon className="size-4" />
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <Outlet context={outlet} />
    </div>
  );
}
