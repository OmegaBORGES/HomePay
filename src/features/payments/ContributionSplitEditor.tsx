import { Field, SelectInput, TextInput } from "@/components/ui/form-controls.tsx";
import { formatCurrency } from "@/lib/format.ts";
import type { ParticipantRow } from "@shared/database.types.ts";
import { contributionsFromSplit, customSplitDifference, type SplitMode, type SplitState } from "./contribution-split.ts";

type ContributionSplitEditorProps = {
  participants: ParticipantRow[];
  amount: number;
  state: SplitState;
  onChange: (next: SplitState) => void;
};

const MODE_LABELS: Record<SplitMode, string> = {
  single: "Uma pessoa pagou tudo",
  equal: "Dividir igualmente",
  custom: "Valores personalizados",
  none: "Não atribuir",
};

export function ContributionSplitEditor({ participants, amount, state, onChange }: ContributionSplitEditorProps) {
  const modes: SplitMode[] = participants.length > 1 ? ["single", "equal", "custom", "none"] : ["single", "none"];
  const preview = contributionsFromSplit(state, amount, participants.map((participant) => participant.id));
  const difference = customSplitDifference(state, amount);

  return (
    <fieldset className="flex flex-col gap-3 rounded-xl border border-stone-200 p-4">
      <legend className="px-1 text-sm font-medium text-stone-700">Quem pagou</legend>
      <Field label="Como dividir" htmlFor="split-mode">
        <SelectInput id="split-mode" value={state.mode} onChange={(event) => onChange({ ...state, mode: event.target.value as SplitMode })}>
          {modes.map((mode) => (
            <option key={mode} value={mode}>
              {MODE_LABELS[mode]}
            </option>
          ))}
        </SelectInput>
      </Field>
      {state.mode === "single" ? (
        <Field label="Participante" htmlFor="split-single">
          <SelectInput id="split-single" value={state.singleParticipantId} onChange={(event) => onChange({ ...state, singleParticipantId: event.target.value })}>
            {participants.map((participant) => (
              <option key={participant.id} value={participant.id}>
                {participant.name}
              </option>
            ))}
          </SelectInput>
        </Field>
      ) : null}
      {state.mode === "custom" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {participants.map((participant) => (
            <Field key={participant.id} label={participant.name} htmlFor={`split-${participant.id}`}>
              <TextInput
                id={`split-${participant.id}`}
                type="number"
                min="0"
                step="0.01"
                value={state.customAmounts[participant.id] ?? ""}
                onChange={(event) => onChange({ ...state, customAmounts: { ...state.customAmounts, [participant.id]: event.target.value } })}
              />
            </Field>
          ))}
          {difference !== 0 ? (
            <p className="text-xs text-amber-700 sm:col-span-2">
              {difference > 0 ? `Faltam ${formatCurrency(difference)} para fechar o valor.` : `Passou ${formatCurrency(-difference)} do valor.`}
            </p>
          ) : null}
        </div>
      ) : null}
      {state.mode === "equal" ? (
        <p className="tabular text-xs text-stone-500">
          {preview.map((part) => `${participants.find((participant) => participant.id === part.participantId)?.name}: ${formatCurrency(part.amount)}`).join(" · ")}
        </p>
      ) : null}
    </fieldset>
  );
}
