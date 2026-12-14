import { FileUp, Sparkles } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Badge } from "@/components/ui/display.tsx";
import { Spinner } from "@/components/ui/feedback.tsx";
import type { PaymentDraft } from "./PaymentFormModal.tsx";
import { readReceipt, receiptValidationError, uploadReceipt, type ImportStatus, type ReceiptImport } from "./receipt-import.ts";

type ReceiptImporterProps = {
  propertyId: string;
  onReview: (draft: PaymentDraft, importId: string) => void;
  reviewedIds: ReadonlySet<string>;
};

const STATUS_LABELS: Record<ImportStatus, string> = {
  enviando: "Enviando...",
  lendo: "Lendo com IA...",
  pronto: "Pronto para revisar",
  "lido-sem-ia": "Preencha manualmente",
  erro: "Erro",
};

export function ReceiptImporter({ propertyId, onReview, reviewedIds }: ReceiptImporterProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [imports, setImports] = useState<ReceiptImport[]>([]);

  const patchImport = (id: string, changes: Partial<ReceiptImport>) =>
    setImports((current) => current.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry)));

  const processFile = async (file: File) => {
    const id = crypto.randomUUID();
    const validationError = receiptValidationError(file);
    setImports((current) => [...current, { id, fileName: file.name, status: validationError ? "erro" : "enviando", draft: null, message: validationError }]);
    if (validationError) return;
    try {
      const receiptPath = await uploadReceipt(propertyId, file);
      patchImport(id, { status: "lendo" });
      const result = await readReceipt(receiptPath);
      patchImport(id, { status: result.usedAi ? "pronto" : "lido-sem-ia", draft: result.draft, message: result.message });
    } catch (error) {
      patchImport(id, { status: "erro", message: error instanceof Error ? error.message : "Falha no envio." });
    }
  };

  const onFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    files.forEach((file) => void processFile(file));
  };

  return (
    <Card>
      <CardHeader
        title="Importar comprovantes"
        description="Envie PIX, boletos pagos ou recibos. A IA lê data, valor e descrição para você só revisar e salvar."
        actions={
          <Button icon={<FileUp className="size-4" />} onClick={() => inputRef.current?.click()}>
            Selecionar arquivos
          </Button>
        }
      />
      <input ref={inputRef} type="file" multiple hidden accept="application/pdf,image/png,image/jpeg,image/webp" onChange={onFilesSelected} />
      {imports.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-stone-500">
          <Sparkles className="size-4 text-accent-500" /> Você pode selecionar vários arquivos de uma vez.
        </p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {imports.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
              <span className="min-w-40 flex-1 truncate text-stone-800">{entry.fileName}</span>
              {entry.status === "enviando" || entry.status === "lendo" ? <Spinner className="size-4" /> : null}
              <Badge tone={entry.status === "erro" ? "danger" : entry.status === "pronto" ? "success" : "neutral"}>
                {reviewedIds.has(entry.id) ? "Salvo" : STATUS_LABELS[entry.status]}
              </Badge>
              {entry.message ? <span className="w-full text-xs text-stone-500">{entry.message}</span> : null}
              {entry.draft && !reviewedIds.has(entry.id) ? (
                <Button size="sm" variant="secondary" onClick={() => onReview(entry.draft as PaymentDraft, entry.id)}>
                  Revisar e salvar
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
