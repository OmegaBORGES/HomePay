export type FurnitureCategory = "sala" | "jantar" | "quarto" | "escritorio" | "cozinha" | "servico" | "banheiro" | "varanda";

export type CatalogFurniture = {
  id: string;
  label: string;
  category: FurnitureCategory;
  width: number;
  depth: number;
  height: number;
  color: string;
};

export const FURNITURE_CATEGORY_LABELS: Record<FurnitureCategory, string> = {
  sala: "Sala de estar",
  jantar: "Sala de jantar",
  quarto: "Quarto",
  escritorio: "Home office",
  cozinha: "Cozinha",
  servico: "Área de serviço",
  banheiro: "Banheiro",
  varanda: "Varanda",
};

export const FURNITURE_CATALOG: readonly CatalogFurniture[] = [
  { id: "sofa-2-lugares", label: "Sofá 2 lugares", category: "sala", width: 1.6, depth: 0.9, height: 0.85, color: "#64748b" },
  { id: "sofa-3-lugares", label: "Sofá 3 lugares", category: "sala", width: 2.1, depth: 0.95, height: 0.85, color: "#64748b" },
  { id: "sofa-retratil", label: "Sofá retrátil", category: "sala", width: 2.3, depth: 1.0, height: 0.95, color: "#475569" },
  { id: "sofa-canto", label: "Sofá de canto (L)", category: "sala", width: 2.4, depth: 1.6, height: 0.85, color: "#475569" },
  { id: "poltrona", label: "Poltrona", category: "sala", width: 0.8, depth: 0.8, height: 0.9, color: "#b45309" },
  { id: "rack-tv", label: "Rack de TV", category: "sala", width: 1.8, depth: 0.45, height: 0.55, color: "#78350f" },
  { id: "mesa-centro", label: "Mesa de centro", category: "sala", width: 1.0, depth: 0.6, height: 0.4, color: "#92400e" },
  { id: "tapete-sala", label: "Tapete", category: "sala", width: 2.0, depth: 1.5, height: 0.02, color: "#d6d3d1" },
  { id: "estante", label: "Estante", category: "sala", width: 1.2, depth: 0.35, height: 1.8, color: "#78350f" },
  { id: "mesa-jantar-4", label: "Mesa de jantar 4 lugares", category: "jantar", width: 1.2, depth: 0.8, height: 0.76, color: "#a16207" },
  { id: "mesa-jantar-6", label: "Mesa de jantar 6 lugares", category: "jantar", width: 1.6, depth: 0.9, height: 0.76, color: "#a16207" },
  { id: "mesa-redonda-4", label: "Mesa redonda 4 lugares", category: "jantar", width: 1.0, depth: 1.0, height: 0.76, color: "#a16207" },
  { id: "aparador", label: "Aparador / buffet", category: "jantar", width: 1.4, depth: 0.45, height: 0.85, color: "#78350f" },
  { id: "cama-solteiro", label: "Cama de solteiro", category: "quarto", width: 0.88, depth: 1.88, height: 0.5, color: "#94a3b8" },
  { id: "cama-casal", label: "Cama de casal", category: "quarto", width: 1.38, depth: 1.88, height: 0.5, color: "#94a3b8" },
  { id: "cama-queen", label: "Cama queen", category: "quarto", width: 1.58, depth: 1.98, height: 0.5, color: "#94a3b8" },
  { id: "cama-king", label: "Cama king", category: "quarto", width: 1.93, depth: 2.03, height: 0.5, color: "#94a3b8" },
  { id: "berco", label: "Berço", category: "quarto", width: 0.7, depth: 1.3, height: 0.95, color: "#f1f5f9" },
  { id: "criado-mudo", label: "Criado-mudo", category: "quarto", width: 0.45, depth: 0.4, height: 0.55, color: "#a16207" },
  { id: "guarda-roupa-casal", label: "Guarda-roupa casal", category: "quarto", width: 1.6, depth: 0.55, height: 2.2, color: "#e7e5e4" },
  { id: "guarda-roupa-solteiro", label: "Guarda-roupa solteiro", category: "quarto", width: 1.0, depth: 0.55, height: 2.1, color: "#e7e5e4" },
  { id: "comoda", label: "Cômoda", category: "quarto", width: 1.0, depth: 0.45, height: 0.9, color: "#d6d3d1" },
  { id: "escrivaninha", label: "Escrivaninha", category: "escritorio", width: 1.2, depth: 0.6, height: 0.75, color: "#a8a29e" },
  { id: "cadeira-escritorio", label: "Cadeira de escritório", category: "escritorio", width: 0.6, depth: 0.6, height: 1.1, color: "#1f2937" },
  { id: "estante-livros", label: "Estante de livros", category: "escritorio", width: 0.8, depth: 0.3, height: 1.8, color: "#78350f" },
  { id: "geladeira", label: "Geladeira", category: "cozinha", width: 0.7, depth: 0.75, height: 1.85, color: "#e2e8f0" },
  { id: "fogao-4-bocas", label: "Fogão 4 bocas", category: "cozinha", width: 0.55, depth: 0.6, height: 0.85, color: "#cbd5e1" },
  { id: "pia-cozinha", label: "Pia com gabinete", category: "cozinha", width: 1.2, depth: 0.55, height: 0.9, color: "#f8fafc" },
  { id: "bancada-cozinha", label: "Bancada / armário inferior", category: "cozinha", width: 1.5, depth: 0.55, height: 0.9, color: "#f5f5f4" },
  { id: "lava-loucas", label: "Lava-louças", category: "cozinha", width: 0.6, depth: 0.6, height: 0.85, color: "#cbd5e1" },
  { id: "mesa-cozinha-2", label: "Mesa de cozinha 2 lugares", category: "cozinha", width: 0.8, depth: 0.6, height: 0.76, color: "#a16207" },
  { id: "maquina-lavar", label: "Máquina de lavar", category: "servico", width: 0.6, depth: 0.65, height: 0.95, color: "#e2e8f0" },
  { id: "tanque", label: "Tanque", category: "servico", width: 0.55, depth: 0.5, height: 0.85, color: "#f8fafc" },
  { id: "armario-servico", label: "Armário de serviço", category: "servico", width: 0.8, depth: 0.4, height: 1.8, color: "#e7e5e4" },
  { id: "vaso-sanitario", label: "Vaso sanitário", category: "banheiro", width: 0.38, depth: 0.65, height: 0.75, color: "#ffffff" },
  { id: "pia-banheiro", label: "Pia com gabinete (banheiro)", category: "banheiro", width: 0.8, depth: 0.45, height: 0.85, color: "#f8fafc" },
  { id: "box-chuveiro", label: "Box do chuveiro", category: "banheiro", width: 0.9, depth: 0.9, height: 1.9, color: "#bae6fd" },
  { id: "mesa-varanda", label: "Mesa de varanda", category: "varanda", width: 0.7, depth: 0.7, height: 0.75, color: "#a16207" },
  { id: "cadeira-varanda", label: "Cadeira de varanda", category: "varanda", width: 0.5, depth: 0.5, height: 0.85, color: "#78350f" },
  { id: "vaso-planta", label: "Vaso com planta", category: "varanda", width: 0.4, depth: 0.4, height: 1.0, color: "#15803d" },
];

const CATALOG_BY_ID = new Map(FURNITURE_CATALOG.map((item) => [item.id, item]));

export function findCatalogFurniture(catalogId: string): CatalogFurniture | undefined {
  return CATALOG_BY_ID.get(catalogId);
}

export function furnitureColorOf(catalogId: string): string {
  return CATALOG_BY_ID.get(catalogId)?.color ?? "#94a3b8";
}
