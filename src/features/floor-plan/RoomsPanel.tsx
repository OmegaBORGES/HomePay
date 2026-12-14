import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import { TextInput } from "@/components/ui/form-controls.tsx";
import { roomAreaInSquareMeters } from "@/domain/floor-plan-geometry.ts";
import { formatNumber } from "@/lib/format.ts";
import type { FloorPlanRoom } from "@shared/floor-plan.ts";

const ROOM_NAME_SUGGESTIONS = [
  "Sala",
  "Sala de estar e jantar",
  "Cozinha",
  "Quarto",
  "Quarto 2",
  "Suíte",
  "Banheiro",
  "Lavabo",
  "Área de serviço",
  "Varanda",
  "Escritório",
  "Hall",
];

type RoomsPanelProps = {
  rooms: FloorPlanRoom[];
  selectedRoomId: string | null;
  pixelsPerMeter: number | null;
  canEdit: boolean;
  onSelect: (roomId: string) => void;
  onChange: (room: FloorPlanRoom) => void;
  onDelete: (roomId: string) => void;
};

function DimensionInput({ label, meters, onChange, disabled }: { label: string; meters: number; onChange: (value: number) => void; disabled: boolean }) {
  return (
    <label className="flex items-center gap-1 text-xs text-stone-500">
      {label}
      <input
        type="number"
        min="0.3"
        step="0.05"
        value={Number(meters.toFixed(2))}
        disabled={disabled}
        onChange={(event) => Number(event.target.value) > 0 && onChange(Number(event.target.value))}
        className="tabular w-16 rounded border border-stone-300 px-1 py-0.5 text-xs text-stone-900"
      />
      m
    </label>
  );
}

export function RoomsPanel({ rooms, selectedRoomId, pixelsPerMeter, canEdit, onSelect, onChange, onDelete }: RoomsPanelProps) {
  if (rooms.length === 0) {
    return <p className="text-sm text-stone-500">Nenhum cômodo desenhado. Use a ferramenta “Cômodo” e arraste sobre a planta.</p>;
  }
  return (
    <ul className="flex flex-col gap-2">
      <datalist id="room-name-suggestions">
        {ROOM_NAME_SUGGESTIONS.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      {rooms.map((room) => (
        <li
          key={room.id}
          className={`rounded-lg border p-2 ${room.id === selectedRoomId ? "border-brand-500 bg-brand-50" : "border-stone-200"}`}
          onClick={() => onSelect(room.id)}
        >
          <div className="flex items-center gap-2">
            <TextInput
              value={room.name}
              list="room-name-suggestions"
              disabled={!canEdit}
              onChange={(event) => onChange({ ...room, name: event.target.value })}
              className="py-1"
              aria-label="Nome do cômodo"
            />
            {canEdit ? <Button variant="ghost" size="sm" aria-label={`Excluir ${room.name}`} icon={<Trash2 className="size-4" />} onClick={() => onDelete(room.id)} /> : null}
          </div>
          {pixelsPerMeter ? (
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <DimensionInput label="L" meters={room.width / pixelsPerMeter} disabled={!canEdit} onChange={(value) => onChange({ ...room, width: value * pixelsPerMeter })} />
              <DimensionInput label="P" meters={room.height / pixelsPerMeter} disabled={!canEdit} onChange={(value) => onChange({ ...room, height: value * pixelsPerMeter })} />
              <span className="tabular text-xs text-stone-500">{formatNumber(roomAreaInSquareMeters(room, pixelsPerMeter))} m²</span>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
