import clsx from "clsx";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import type { ReactNode } from "react";

type AlertTone = "info" | "success" | "warning" | "error";

const ALERT_STYLES: Record<AlertTone, { container: string; icon: ReactNode }> = {
  info: { container: "border-sky-200 bg-sky-50 text-sky-900", icon: <Info className="size-4" aria-hidden /> },
  success: {
    container: "border-emerald-200 bg-emerald-50 text-emerald-900",
    icon: <CheckCircle2 className="size-4" aria-hidden />,
  },
  warning: {
    container: "border-amber-200 bg-amber-50 text-amber-900",
    icon: <AlertTriangle className="size-4" aria-hidden />,
  },
  error: { container: "border-red-200 bg-red-50 text-red-900", icon: <XCircle className="size-4" aria-hidden /> },
};

type AlertProps = {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  className?: string;
};

export function Alert({ tone = "info", title, children, className }: AlertProps) {
  const style = ALERT_STYLES[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={clsx("flex gap-3 rounded-xl border p-3 text-sm", style.container, className)}>
      <span className="mt-0.5 shrink-0">{style.icon}</span>
      <div className="space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="leading-relaxed">{children}</div> : null}
      </div>
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Carregando"
      className={clsx("inline-block size-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent", className)}
    />
  );
}

export function LoadingState({ label = "Carregando..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-stone-500">
      <Spinner />
      {label}
    </div>
  );
}

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: ReactNode;
  action?: ReactNode;
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">{icon}</div>
      <h3 className="text-base font-semibold text-stone-900">{title}</h3>
      <p className="max-w-md text-sm text-stone-500">{description}</p>
      {action}
    </div>
  );
}
