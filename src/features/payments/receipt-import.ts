import { postJson } from "@/lib/api-client.ts";
import { uploadPropertyFile } from "@/lib/storage.ts";
import type { PaymentCategory } from "@shared/payment-categories.ts";
import type { PaymentDraft } from "./PaymentFormModal.tsx";

type ReceiptExtraction = {
  isPaymentReceipt: boolean;
  paidOn: string | null;
  amount: number | null;
  payee: string | null;
  description: string;
  category: PaymentCategory;
};

export type ImportStatus = "enviando" | "lendo" | "pronto" | "lido-sem-ia" | "erro";

export type ReceiptImport = {
  id: string;
  fileName: string;
  status: ImportStatus;
  draft: PaymentDraft | null;
  message: string | null;
};

const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const MAX_RECEIPT_BYTES = 10 * 1024 * 1024;

export function receiptValidationError(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return "Formato não suportado.";
  if (file.size > MAX_RECEIPT_BYTES) return "Arquivo maior que 10 MB.";
  return null;
}

function draftFromExtraction(receiptPath: string, extraction: ReceiptExtraction): PaymentDraft {
  const payee = extraction.payee ? ` — ${extraction.payee}` : "";
  return {
    receiptPath,
    paidOn: extraction.paidOn,
    amount: extraction.amount,
    category: extraction.category,
    description: `${extraction.description}${payee}`.slice(0, 200),
  };
}

function blankDraft(receiptPath: string): PaymentDraft {
  return { receiptPath, paidOn: null, amount: null, category: "outro", description: "" };
}

export async function uploadReceipt(propertyId: string, file: File): Promise<string> {
  return uploadPropertyFile("receipts", propertyId, file, file.name);
}

export async function readReceipt(receiptPath: string): Promise<{ draft: PaymentDraft; usedAi: boolean; message: string | null }> {
  try {
    const extraction = await postJson<ReceiptExtraction>("/api/receipts/extract", { storagePath: receiptPath });
    const message = extraction.isPaymentReceipt ? null : "Este arquivo não parece ser um comprovante de pagamento.";
    return { draft: draftFromExtraction(receiptPath, extraction), usedAi: true, message };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível ler automaticamente.";
    return { draft: blankDraft(receiptPath), usedAi: false, message };
  }
}
