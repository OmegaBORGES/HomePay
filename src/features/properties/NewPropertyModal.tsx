import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, TextInput } from "@/components/ui/form-controls.tsx";
import { Modal } from "@/components/ui/Modal.tsx";
import { useCurrentUser } from "@/features/auth/auth-context.ts";
import { EMPTY_PROPERTY_FORM, PropertyFormSchema, propertyFormToRow, type PropertyFormValues } from "./property-form-schema.ts";
import { useCreateProperty } from "./property-queries.ts";
import { PropertyFormFields } from "./PropertyFormFields.tsx";

type NewPropertyModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

function defaultOwnerName(email: string | undefined): string {
  return email?.split("@")[0] ?? "";
}

export function NewPropertyModal({ isOpen, onClose }: NewPropertyModalProps) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const createProperty = useCreateProperty();
  const [ownerName, setOwnerName] = useState(defaultOwnerName(user.email));
  const [partnerName, setPartnerName] = useState("");
  const form = useForm<PropertyFormValues>({ resolver: zodResolver(PropertyFormSchema), defaultValues: EMPTY_PROPERTY_FORM });
  const isShared = useWatch({ control: form.control, name: "ownership" }) !== "individual";

  const onSubmit = form.handleSubmit(async (values) => {
    const property = propertyFormToRow(values);
    const created = await createProperty.mutateAsync({
      property: { ...property, name: values.name },
      participantNames: isShared ? [ownerName, partnerName] : [ownerName],
      ownerUserId: user.id,
    });
    onClose();
    navigate(`/imoveis/${created.id}/configuracao`);
  });

  return (
    <Modal title="Cadastrar imóvel" isOpen={isOpen} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <PropertyFormFields form={form} compact />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Seu nome" htmlFor="owner-name">
            <TextInput id="owner-name" value={ownerName} onChange={(event) => setOwnerName(event.target.value)} />
          </Field>
          {isShared ? (
            <Field label="Nome de quem compra com você" htmlFor="partner-name" hint="Você poderá convidar essa pessoa depois.">
              <TextInput id="partner-name" value={partnerName} onChange={(event) => setPartnerName(event.target.value)} />
            </Field>
          ) : null}
        </div>
        {createProperty.error ? <Alert tone="error">{errorMessageOf(createProperty.error)}</Alert> : null}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={form.formState.isSubmitting}>
            Cadastrar e configurar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
