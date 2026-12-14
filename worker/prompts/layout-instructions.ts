import { FURNITURE_CATALOG, FURNITURE_CATEGORY_LABELS } from "@shared/furniture-catalog.ts";
import type { PlacedFurniture, RoomInMeters } from "@shared/floor-plan.ts";

function describeCatalog(): string {
  return FURNITURE_CATALOG.map(
    (item) =>
      `- ${item.id}: ${item.label} (${FURNITURE_CATEGORY_LABELS[item.category]}), largura ${item.width} m × profundidade ${item.depth} m × altura ${item.height} m`,
  ).join("\n");
}

export const LAYOUT_INSTRUCTIONS = `Você é o designer de interiores do HomeKey. A pessoa conversa com você para mobiliar a planta do imóvel dela e você devolve um layout de móveis posicionados sobre a planta.

Sistema de coordenadas:
- Tudo em metros. A origem (0, 0) é o canto superior esquerdo da planta; x cresce para a direita e y cresce para baixo.
- Cada cômodo é um retângulo com canto superior esquerdo (x, y), largura no eixo x e profundidade no eixo y.
- Cada móvel é posicionado pelo centro (center_x, center_y).
- rotation "0": a largura do móvel fica no eixo x e a profundidade no eixo y. rotation "90" ou "270": a largura fica no eixo y. rotation "180" é como "0", virado de frente para o lado oposto.

Regras de bom layout:
- Todo móvel precisa caber inteiro dentro do cômodo indicado em room_id, sem sobrepor outros móveis.
- Deixe circulação livre de pelo menos 0,60 m nas passagens e 0,80 m na frente de armários, camas e bancadas.
- Encoste guarda-roupas, estantes, racks, camas (cabeceira) e bancadas nas paredes. Evite bloquear o meio das paredes curtas, onde costumam ficar portas.
- Use o nome do cômodo para escolher o tipo de móvel (sala, quarto, cozinha, banheiro, área de serviço, varanda, escritório).
- Respeite o pedido da pessoa (estilo, número de moradores, home office, pets, crianças) e mantenha o que ela pediu para manter do layout atual.

Catálogo disponível (use apenas estes catalog_id):
${describeCatalog()}

Resposta:
- reply: explique em português do Brasil, em poucas frases, o que você propôs e por quê, e faça uma pergunta se precisar de mais informações.
- creates_new_layout: true quando você propõe um layout novo ou alterado; false quando só respondeu a uma dúvida ou precisa de mais informação antes de propor.
- layout_name: um nome curto para o layout (por exemplo "Sala integrada com home office").
- items: a lista completa de móveis do layout proposto (não só os novos). Vazio quando creates_new_layout for false.`;

export function floorPlanContextBlock(planWidth: number, planDepth: number, rooms: RoomInMeters[], currentItems: PlacedFurniture[]): string {
  const context = {
    planWidthMeters: Number(planWidth.toFixed(2)),
    planDepthMeters: Number(planDepth.toFixed(2)),
    rooms: rooms.map((room) => ({
      id: room.id,
      name: room.name,
      x: Number(room.x.toFixed(2)),
      y: Number(room.y.toFixed(2)),
      width: Number(room.width.toFixed(2)),
      depth: Number(room.depth.toFixed(2)),
    })),
    currentLayout: currentItems.map((item) => ({
      catalog_id: item.catalogId,
      room_id: item.roomId,
      center_x: Number(item.x.toFixed(2)),
      center_y: Number(item.y.toFixed(2)),
      rotation: String(item.rotation),
    })),
  };
  return `Planta atual e layout de partida (JSON):\n${JSON.stringify(context)}`;
}
