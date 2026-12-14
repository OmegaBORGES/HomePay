import { Mail, Pencil, Plus, Trash2, UserCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Badge } from "@/components/ui/display.tsx";
import { Alert, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { seriesColorAt } from "@/lib/chart-palette.ts";
import { formatCurrency } from "@/lib/format.ts";
import type { ParticipantRow, PropertyInviteRow } from "@shared/database.types.ts";
import { ParticipantFormModal } from "./ParticipantFormModal.tsx";
import { useCreateInvite, useDeleteParticipant, useInvites, useParticipants } from "./participant-queries.ts";

type ParticipantsPanelProps = {
  propertyId: string;
  canEdit: boolean;
};

type EditorState = { isOpen: boolean; participant: ParticipantRow | null };

function inviteStatusOf(participant: ParticipantRow, invites: PropertyInviteRow[]): "conectado" | "convidado" | "sem-convite" {
  if (participant.user_id) return "conectado";
  return invites.some((invite) => invite.email === participant.email) ? "convidado" : "sem-convite";
}

function ParticipantRowView({
  participant,
  status,
  canEdit,
  onEdit,
  onInvite,
  onDelete,
}: {
  participant: ParticipantRow;
  status: ReturnType<typeof inviteStatusOf>;
  canEdit: boolean;
  onEdit: () => void;
  onInvite: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span className="size-3 rounded-full" style={{ backgroundColor: participant.color }} aria-hidden />
      <div className="min-w-40 flex-1">
        <p className="font-medium text-stone-900">{participant.name}</p>
        <p className="text-xs text-stone-500">
          {participant.email ?? "Sem e-mail"}
          {participant.monthly_income ? ` · renda ${formatCurrency(participant.monthly_income)}` : ""}
        </p>
      </div>
      {status === "conectado" ? (
        <Badge tone="success">
          <UserCheck className="size-3" /> Tem acesso
        </Badge>
      ) : null}
      {status === "convidado" ? <Badge tone="warning">Convite pendente</Badge> : null}
      {canEdit ? (
        <div className="flex gap-1">
          {status === "sem-convite" && participant.email ? (
            <Button variant="ghost" size="sm" icon={<Mail className="size-4" />} onClick={onInvite}>
              Convidar
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" aria-label={`Editar ${participant.name}`} icon={<Pencil className="size-4" />} onClick={onEdit} />
          <Button variant="ghost" size="sm" aria-label={`Remover ${participant.name}`} icon={<Trash2 className="size-4" />} onClick={onDelete} />
        </div>
      ) : null}
    </li>
  );
}

export function ParticipantsPanel({ propertyId, canEdit }: ParticipantsPanelProps) {
  const participants = useParticipants(propertyId);
  const invites = useInvites(propertyId, canEdit);
  const createInvite = useCreateInvite(propertyId);
  const deleteParticipant = useDeleteParticipant(propertyId);
  const [editor, setEditor] = useState<EditorState>({ isOpen: false, participant: null });
  const mutationError = createInvite.error ?? deleteParticipant.error;

  const confirmDelete = (participant: ParticipantRow) => {
    if (window.confirm(`Remover ${participant.name}? As contribuições registradas para essa pessoa também serão apagadas.`)) {
      deleteParticipant.mutate(participant.id);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Quem está comprando"
        description="Cada participante tem suas contribuições registradas mês a mês. Convide por e-mail quem também deve acessar o imóvel."
        actions={
          canEdit ? (
            <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={() => setEditor({ isOpen: true, participant: null })}>
              Adicionar
            </Button>
          ) : null
        }
      />
      {participants.isPending ? <LoadingState /> : null}
      {mutationError ? <Alert tone="error">{errorMessageOf(mutationError)}</Alert> : null}
      <ul className="divide-y divide-stone-100">
        {(participants.data ?? []).map((participant) => (
          <ParticipantRowView
            key={participant.id}
            participant={participant}
            status={inviteStatusOf(participant, invites.data ?? [])}
            canEdit={canEdit}
            onEdit={() => setEditor({ isOpen: true, participant })}
            onInvite={() => createInvite.mutate({ email: participant.email ?? "", role: "editor" })}
            onDelete={() => confirmDelete(participant)}
          />
        ))}
      </ul>
      {createInvite.isSuccess ? (
        <Alert tone="success" className="mt-3">
          Convite registrado. Quando a pessoa criar a conta (ou entrar) com esse e-mail, o imóvel aparece para ela automaticamente.
        </Alert>
      ) : null}
      <ParticipantFormModal
        propertyId={propertyId}
        participant={editor.participant}
        defaultColor={seriesColorAt(participants.data?.length ?? 0)}
        isOpen={editor.isOpen}
        onClose={() => setEditor({ isOpen: false, participant: null })}
      />
    </Card>
  );
}
