import type { UseFormReturn } from "react-hook-form";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui/form-controls.tsx";
import { optionalNumber } from "@/components/ui/form-values.ts";
import { pricePerSquareMeter } from "@/domain/property-summary.ts";
import { formatCurrency } from "@/lib/format.ts";
import type { PropertyFormValues } from "./property-form-schema.ts";
import {
  CORRECTION_INDEX_LABELS,
  PROPERTY_KIND_LABELS,
  PROPERTY_OWNERSHIP_LABELS,
  PROPERTY_STAGE_LABELS,
  optionsOf,
} from "./property-labels.ts";

type PropertyFormFieldsProps = {
  form: UseFormReturn<PropertyFormValues>;
  compact?: boolean;
};

export function PropertyFormFields({ form, compact }: PropertyFormFieldsProps) {
  const { register, formState, watch } = form;
  const errors = formState.errors;
  const pricePerM2 = pricePerSquareMeter(watch("total_price"), watch("private_area_m2"));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Nome do imóvel" htmlFor="name" error={errors.name?.message} className="md:col-span-2">
        <TextInput id="name" placeholder="Ex.: Apê da Vila Mariana" {...register("name")} />
      </Field>
      <Field label="Tipo" htmlFor="kind">
        <SelectInput id="kind" {...register("kind")}>
          {optionsOf(PROPERTY_KIND_LABELS).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Situação" htmlFor="stage">
        <SelectInput id="stage" {...register("stage")}>
          {optionsOf(PROPERTY_STAGE_LABELS).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Quem está comprando" htmlFor="ownership">
        <SelectInput id="ownership" {...register("ownership")}>
          {optionsOf(PROPERTY_OWNERSHIP_LABELS).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Valor total do imóvel (R$)" htmlFor="total_price" error={errors.total_price?.message}>
        <TextInput id="total_price" type="number" step="0.01" min="0" {...register("total_price", optionalNumber)} />
      </Field>
      <Field
        label="Área privativa (m²)"
        htmlFor="private_area_m2"
        error={errors.private_area_m2?.message}
        hint={pricePerM2 ? `${formatCurrency(pricePerM2)} por m²` : undefined}
      >
        <TextInput id="private_area_m2" type="number" step="0.01" min="0" {...register("private_area_m2", optionalNumber)} />
      </Field>
      {compact ? null : (
        <>
          <Field label="Entrada combinada (R$)" htmlFor="down_payment" hint="Soma de sinal, mensais, balões e chaves, se houver.">
            <TextInput id="down_payment" type="number" step="0.01" min="0" {...register("down_payment", optionalNumber)} />
          </Field>
          <Field label="Entrega das chaves" htmlFor="keys_date">
            <TextInput id="keys_date" type="date" {...register("keys_date")} />
          </Field>
          <Field label="Construtora ou vendedor" htmlFor="developer">
            <TextInput id="developer" {...register("developer")} />
          </Field>
          <Field label="Índice de correção do contrato" htmlFor="correction_index">
            <SelectInput id="correction_index" {...register("correction_index")}>
              {optionsOf(CORRECTION_INDEX_LABELS).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Endereço" htmlFor="address" className="md:col-span-2">
            <TextInput id="address" {...register("address")} />
          </Field>
          <Field label="Anotações" htmlFor="notes" className="md:col-span-2">
            <TextArea id="notes" {...register("notes")} />
          </Field>
        </>
      )}
    </div>
  );
}
