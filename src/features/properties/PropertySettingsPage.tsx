import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { ParticipantsPanel } from "@/features/participants/ParticipantsPanel.tsx";
import { PropertyFormSchema, propertyFormToRow, propertyRowToForm, type PropertyFormValues } from "./property-form-schema.ts";
import { usePropertyOutlet } from "./property-outlet.ts";
import { useDeleteProperty, useUpdateProperty } from "./property-queries.ts";
import { PropertyFormFields } from "./PropertyFormFields.tsx";

function DangerZone({ propertyId, propertyName }: { propertyId: string; propertyName: string }) {
  const navigate = useNavigate();
  const deleteProperty = useDeleteProperty();
  const confirmAndDelete = async () => {
    const typed = window.prompt(`Esta ação apaga todos os dados de "${propertyName}". Digite o nome do imóvel para confirmar.`);
    if (typed?.trim() !== propertyName) {
      return;
    }
    await deleteProperty.mutateAsync(propertyId);
    navigate("/imoveis");
  };
  return (
    <Card className="border-red-200">
      <CardHeader title="Excluir imóvel" description="Remove plano, pagamentos, plantas e layouts. Arquivos enviados também deixam de ficar acessíveis." />
      {deleteProperty.error ? <Alert tone="error">{errorMessageOf(deleteProperty.error)}</Alert> : null}
      <Button variant="danger" icon={<Trash2 className="size-4" />} isLoading={deleteProperty.isPending} onClick={() => void confirmAndDelete()}>
        Excluir imóvel
      </Button>
    </Card>
  );
}

export function PropertySettingsPage() {
  const { property, canEdit, role } = usePropertyOutlet();
  const updateProperty = useUpdateProperty(property.id);
  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(PropertyFormSchema),
    defaultValues: propertyRowToForm(property),
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await updateProperty.mutateAsync(propertyFormToRow(values));
    form.reset(values);
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <Card>
        <CardHeader title="Dados do imóvel" description="Metragem, valores e datas usados em todos os cálculos do HomeKey." />
        <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
          <fieldset disabled={!canEdit} className="contents">
            <PropertyFormFields form={form} />
          </fieldset>
          {updateProperty.error ? <Alert tone="error">{errorMessageOf(updateProperty.error)}</Alert> : null}
          {updateProperty.isSuccess && !form.formState.isDirty ? <Alert tone="success">Dados salvos.</Alert> : null}
          {canEdit ? (
            <div className="flex justify-end">
              <Button type="submit" isLoading={form.formState.isSubmitting} disabled={!form.formState.isDirty}>
                Salvar alterações
              </Button>
            </div>
          ) : null}
        </form>
      </Card>
      <div className="flex flex-col gap-6">
        <ParticipantsPanel propertyId={property.id} canEdit={canEdit} />
        {role === "owner" ? <DangerZone propertyId={property.id} propertyName={property.name} /> : null}
      </div>
    </div>
  );
}
