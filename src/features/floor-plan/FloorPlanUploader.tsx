import { Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import type { FloorPlanRow } from "@shared/database.types.ts";
import { useCreateFloorPlan } from "./floor-plan-queries.ts";
import { preparePlanImage } from "./prepare-plan-image.ts";

type FloorPlanUploaderProps = {
  propertyId: string;
  onCreated: (plan: FloorPlanRow) => void;
  label?: string;
};

export function FloorPlanUploader({ propertyId, onCreated, label = "Enviar planta" }: FloorPlanUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const createPlan = useCreateFloorPlan(propertyId);
  const [prepareError, setPrepareError] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);

  const onFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPrepareError(null);
    setIsPreparing(true);
    try {
      const image = await preparePlanImage(file);
      const created = await createPlan.mutateAsync({ image, name: file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "Planta" });
      onCreated(created);
    } catch (error) {
      setPrepareError(errorMessageOf(error));
    } finally {
      setIsPreparing(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <input ref={inputRef} type="file" hidden accept="application/pdf,image/png,image/jpeg,image/webp" onChange={(event) => void onFileSelected(event)} />
      <Button icon={<Upload className="size-4" />} isLoading={isPreparing} onClick={() => inputRef.current?.click()}>
        {label}
      </Button>
      {prepareError ? <Alert tone="error">{prepareError}</Alert> : null}
    </div>
  );
}
