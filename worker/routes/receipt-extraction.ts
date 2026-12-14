import type Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { PAYMENT_CATEGORIES, PAYMENT_CATEGORY_LABELS } from "@shared/payment-categories.ts";
import { authenticate, type UserSupabaseClient } from "../auth.ts";
import { CLAUDE_MODEL, SERVER_SIDE_FALLBACK_BETA, createClaudeClient, httpErrorFromClaude } from "../claude.ts";
import { HttpError, jsonResponse, readJsonBody } from "../http.ts";

const RECEIPTS_BUCKET = "receipts";
const STORAGE_PATH_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[^/]+$/;
const IMAGE_MEDIA_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"] as const;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type ImageMediaType = (typeof IMAGE_MEDIA_TYPES)[number];

const ReceiptRequestSchema = z.object({
  storagePath: z.string().regex(STORAGE_PATH_PATTERN),
});

const ReceiptDataSchema = z.object({
  is_payment_receipt: z.boolean(),
  paid_on: z.string().nullable(),
  amount: z.number().nullable(),
  payee: z.string().nullable(),
  description: z.string(),
  suggested_category: z.enum(PAYMENT_CATEGORIES),
});

const categoryGuide = PAYMENT_CATEGORIES.map((category) => `${category} = ${PAYMENT_CATEGORY_LABELS[category]}`).join("; ");

const RECEIPT_INSTRUCTIONS = `Você lê comprovantes de pagamento brasileiros (PIX, TED, boleto pago, recibo, nota fiscal) enviados por quem está comprando um imóvel.
Extraia: a data do pagamento (paid_on, formato AAAA-MM-DD), o valor pago em reais (amount, número com ponto decimal), quem recebeu (payee) e uma descrição curta em português (description).
Escolha suggested_category entre: ${categoryGuide}.
Se o documento não for um comprovante de pagamento, marque is_payment_receipt como false. Se não conseguir ler um campo com segurança, devolva null nele em vez de adivinhar.`;

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function isImageMediaType(mediaType: string): mediaType is ImageMediaType {
  return (IMAGE_MEDIA_TYPES as readonly string[]).includes(mediaType);
}

async function downloadReceipt(supabase: UserSupabaseClient, storagePath: string): Promise<Blob> {
  const { data, error } = await supabase.storage.from(RECEIPTS_BUCKET).download(storagePath);
  if (error || !data) {
    throw new HttpError(404, "Comprovante não encontrado.");
  }
  return data;
}

async function receiptContentBlock(file: Blob): Promise<Anthropic.Beta.BetaContentBlockParam> {
  const data = toBase64(new Uint8Array(await file.arrayBuffer()));
  if (file.type === "application/pdf") {
    return { type: "document", source: { type: "base64", media_type: "application/pdf", data } };
  }
  if (isImageMediaType(file.type)) {
    return { type: "image", source: { type: "base64", media_type: file.type, data } };
  }
  throw new HttpError(415, "Formato não suportado. Envie PDF, PNG, JPG ou WEBP.");
}

async function extractReceiptData(env: Env, content: Anthropic.Beta.BetaContentBlockParam) {
  const response = await createClaudeClient(env).beta.messages.parse({
    model: CLAUDE_MODEL,
    max_tokens: 4000,
    betas: [SERVER_SIDE_FALLBACK_BETA],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(ReceiptDataSchema) },
    system: RECEIPT_INSTRUCTIONS,
    messages: [{ role: "user", content: [content, { type: "text", text: "Extraia os dados deste comprovante." }] }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new HttpError(422, "Não foi possível ler este comprovante. Preencha os dados manualmente.");
  }
  return response.parsed_output;
}

export async function handleReceiptExtraction(request: Request, env: Env): Promise<Response> {
  const { supabase } = await authenticate(request, env);
  const body = await readJsonBody(request, ReceiptRequestSchema);
  const content = await receiptContentBlock(await downloadReceipt(supabase, body.storagePath));
  const extracted = await extractReceiptData(env, content).catch((error: unknown) => {
    throw httpErrorFromClaude(error, "receipt_extraction");
  });
  return jsonResponse({
    isPaymentReceipt: extracted.is_payment_receipt,
    paidOn: extracted.paid_on && ISO_DATE_PATTERN.test(extracted.paid_on) ? extracted.paid_on : null,
    amount: extracted.amount !== null && extracted.amount > 0 ? Number(extracted.amount.toFixed(2)) : null,
    payee: extracted.payee,
    description: extracted.description,
    category: extracted.suggested_category,
  });
}
