import { RotateCw, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { TextInput } from "@/components/ui/form-controls.tsx";
import { findRoomAt, roomCenterInMeters } from "@/domain/floor-plan-geometry.ts";
import type { FloorPlanRow, FurnitureLayoutRow } from "@shared/database.types.ts";
import type { CatalogFurniture } from "@shared/furniture-catalog.ts";
import { FurniturePalette } from "./FurniturePalette.tsx";
import { placeCatalogItem, removeItem, rotateItem } from "./layout-editing.ts";
import { LayoutEditor } from "./LayoutEditor.tsx";
import { useUpdateLayout } from "./layout-queries.ts";
import { useLayoutDraft } from "./use-layout-draft.ts";

type LayoutWorkspaceProps = {
  plan: FloorPlanRow;
  pixelsPerMeter: number;
  imageUrl: string | undefined;
  layout: FurnitureLayoutRow;
  canEdit: boolean;
  activeRoomId: string | null;
};

export function LayoutWorkspace({ plan, pixelsPerMeter, imageUrl, layout, canEdit, activeRoomId }: LayoutWorkspaceProps) {
  const draft = useLayoutDraft(layout);
  const updateLayout = useUpdateLayout(plan.id);
  const bounds = { width: plan.image_width / pixelsPerMeter, depth: plan.image_height / pixelsPerMeter };
  const selectedItem = draft.items.find((item) => item.id === draft.selectedItemId) ?? null;

  const addFurniture = (catalogItem: CatalogFurniture) => {
    const room = plan.rooms.find((candidate) => candidate.id === activeRoomId) ?? plan.rooms[0] ?? null;
    const center = room ? roomCenterInMeters(room, pixelsPerMeter) : { x: bounds.width / 2, y: bounds.depth / 2 };
    const placed = placeCatalogItem(catalogItem, center, room?.id ?? null, bounds);
    const roomAtCenter = findRoomAt(plan.rooms, { x: placed.x * pixelsPerMeter, y: placed.y * pixelsPerMeter });
    draft.changeItems([...draft.items, { ...placed, roomId: roomAtCenter?.id ?? null }]);
    draft.setSelectedItemId(placed.id);
  };

  const save = async () => {
    await updateLayout.mutateAsync({ id: layout.id, name: draft.name.trim() || layout.name, items: draft.items });
    draft.markSaved();
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <TextInput value={draft.name} disabled={!canEdit} onChange={(event) => draft.rename(event.target.value)} aria-label="Nome do layout" className="max-w-xs" />
          {selectedItem && canEdit ? (
            <>
              <span className="text-sm text-stone-600">{selectedItem.label}</span>
              <Button size="sm" variant="secondary" icon={<RotateCw className="size-4" />} onClick={() => draft.changeItems(rotateItem(draft.items, selectedItem.id, bounds))}>
                Girar
              </Button>
              <Button size="sm" variant="ghost" icon={<Trash2 className="size-4" />} onClick={() => draft.changeItems(removeItem(draft.items, selectedItem.id))}>
                Remover
              </Button>
            </>
          ) : null}
          {canEdit ? (
            <Button size="sm" className="ml-auto" icon={<Save className="size-4" />} disabled={!draft.isDirty} isLoading={updateLayout.isPending} onClick={() => void save()}>
              {draft.isDirty ? "Salvar layout" : "Salvo"}
            </Button>
          ) : null}
        </div>
        <LayoutEditor
          plan={plan}
          pixelsPerMeter={pixelsPerMeter}
          imageUrl={imageUrl}
          items={draft.items}
          selectedItemId={draft.selectedItemId}
          canEdit={canEdit}
          onSelect={draft.setSelectedItemId}
          onItemsChange={draft.changeItems}
        />
        <p className="text-xs text-stone-500">Arraste os móveis para posicionar. Medidas reais em metros, conforme a escala calibrada na planta.</p>
        {updateLayout.error ? <Alert tone="error">{errorMessageOf(updateLayout.error)}</Alert> : null}
      </div>
      {canEdit ? (
        <Card>
          <CardHeader title="Catálogo" description="Clique para adicionar no cômodo escolhido." />
          <FurniturePalette onAdd={addFurniture} disabled={!canEdit} />
        </Card>
      ) : null}
    </div>
  );
}
