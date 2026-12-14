import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, TextInput } from "@/components/ui/form-controls.tsx";
import { optionalNumber } from "@/components/ui/form-values.ts";
import { Modal } from "@/components/ui/Modal.tsx";
import { CATEGORICAL_SERIES } from "@/lib/chart-palette.ts";
import type { ParticipantRow } from "@shared/database.types.ts";
import { useSaveParticipant } from "./participant-queries.ts";

const ParticipantSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome.").max(80),
  email: z.union([z.literal(""), z.email("E-mail inválido.")]),
  monthly_income: z.number().min(0).nullable(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

type ParticipantFormValues = z.infer<typeof ParticipantSchema>;

type ParticipantFormModalProps = {
  propertyId: string;
  participant: ParticipantRow | null;
  defaultColor: string;
  isOpen: boolean;
  onClose: () => void;
};

function initialValues(participant: ParticipantRow | null, defaultColor: string): ParticipantFormValues {
  return {
    name: participant?.name ?? "",
    email: participant?.email ?? "",
    monthly_income: participant?.monthly_income ?? null,
    color: participant?.color ?? defaultColor,
  };
}

export function ParticipantFormModal({ propertyId, participant, defaultColor, isOpen, onClose }: ParticipantFormModalProps) {
  const saveParticipant = useSaveParticipant(propertyId);
  const form = useForm<ParticipantFormValues>({
    resolver: zodResolver(ParticipantSchema),
    defaultValues: initialValues(participant, defaultColor),
  });
  const selectedColor = useWatch({ control: form.control, name: "color" });

  useEffect(() => {
    if (isOpen) {
      form.reset(initialValues(participant, defaultColor));
    }
  }, [isOpen, participant, defaultColor, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    await saveParticipant.mutateAsync({
      id: participant?.id,
      property_id: propertyId,
      name: values.name,
      email: values.email ? values.email.toLowerCase() : null,
      monthly_income: values.monthly_income,
      color: values.color,
    });
    onClose();
  });

  return (
    <Modal title={participant ? "Editar participante" : "Adicionar participante"} isOpen={isOpen} onClose={onClose}>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Field label="Nome" htmlFor="participant-name" error={form.formState.errors.name?.message}>
          <TextInput id="participant-name" {...form.register("name")} />
        </Field>
        <Field label="E-mail" htmlFor="participant-email" error={form.formState.errors.email?.message} hint="Opcional. Usado para convidar a pessoa a acessar o imóvel.">
          <TextInput id="participant-email" type="email" {...form.register("email")} />
        </Field>
        <Field label="Renda bruta mensal (R$)" htmlFor="participant-income" hint="Opcional. Ajuda o assistente a avaliar o orçamento.">
          <TextInput id="participant-income" type="number" step="0.01" min="0" {...form.register("monthly_income", optionalNumber)} />
        </Field>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-stone-700">Cor nos gráficos</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORICAL_SERIES.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Cor ${color}`}
                aria-pressed={selectedColor === color}
                onClick={() => form.setValue("color", color)}
                className={`size-8 rounded-full border-2 ${selectedColor === color ? "border-stone-900" : "border-white shadow"}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </fieldset>
        {saveParticipant.error ? <Alert tone="error">{errorMessageOf(saveParticipant.error)}</Alert> : null}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={form.formState.isSubmitting}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
