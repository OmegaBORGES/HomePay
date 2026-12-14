import { CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router";
import { Card, CardHeader } from "@/components/ui/Card.tsx";

export type ChecklistItem = {
  label: string;
  done: boolean;
  to: string;
};

export function SetupChecklist({ items }: { items: ChecklistItem[] }) {
  const doneCount = items.filter((item) => item.done).length;
  if (doneCount === items.length) {
    return null;
  }
  return (
    <Card className="border-brand-200 bg-brand-50/40">
      <CardHeader title="Complete o cadastro do seu imóvel" description={`${doneCount} de ${items.length} etapas concluídas`} />
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.label}>
            <Link to={item.to} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white">
              {item.done ? <CheckCircle2 className="size-4 text-emerald-600" /> : <Circle className="size-4 text-stone-400" />}
              <span className={item.done ? "text-stone-500 line-through" : "text-stone-800"}>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
