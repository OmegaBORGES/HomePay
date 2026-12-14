import type { PreparedPlanImage } from "./floor-plan-queries.ts";

const TARGET_PDF_WIDTH = 2400;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Não foi possível converter a planta."))), "image/png");
  });
}

async function renderPdfFirstPage(file: File): Promise<PreparedPlanImage> {
  const pdfjs = await import("pdfjs-dist");
  const workerModule = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const document = await loadingTask.promise;
  const page = await document.getPage(1);
  const baseViewport = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: TARGET_PDF_WIDTH / baseViewport.width });
  const canvas = window.document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  await page.render({ canvas, viewport }).promise;
  const blob = await canvasToPng(canvas);
  await loadingTask.destroy();
  return { blob, fileName: file.name.replace(/\.pdf$/i, ".png"), width: canvas.width, height: canvas.height };
}

async function readImage(file: File): Promise<PreparedPlanImage> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("A imagem passa de 15 MB. Reduza o tamanho e tente de novo.");
  }
  const bitmap = await createImageBitmap(file);
  const dimensions = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return { blob: file, fileName: file.name, ...dimensions };
}

export async function preparePlanImage(file: File): Promise<PreparedPlanImage> {
  if (file.type === "application/pdf") {
    return renderPdfFirstPage(file);
  }
  if (IMAGE_TYPES.includes(file.type)) {
    return readImage(file);
  }
  throw new Error("Envie a planta em PDF, PNG, JPG ou WEBP.");
}
