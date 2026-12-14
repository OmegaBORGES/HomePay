import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, SelectInput, TextInput } from "@/components/ui/form-controls.tsx";
import type { MediaKind } from "@shared/database.types.ts";
import { MEDIA_KIND_LABELS } from "./media-labels.ts";
import { useCreateMediaAsset } from "./media-queries.ts";
import { externalVideoSource } from "./video-embed.ts";

const MAX_MEDIA_BYTES = 50 * 1024 * 1024;
const ACCEPT_BY_KIND: Record<MediaKind, string> = {
  video_decorado: "video/mp4,video/webm,video/quicktime",
  foto: "image/png,image/jpeg,image/webp",
  documento: "application/pdf,image/png,image/jpeg",
};

type SourceMode = "arquivo" | "link";

function validationErrorOf(title: string, mode: SourceMode, file: File | null, url: string): string | null {
  if (!title.trim()) return "Dê um título.";
  if (mode === "arquivo" && !file) return "Escolha um arquivo.";
  if (mode === "arquivo" && file && file.size > MAX_MEDIA_BYTES) return "O arquivo passa de 50 MB. Para vídeos maiores, use um link do YouTube ou Vimeo.";
  if (mode === "link" && !externalVideoSource(url)) return "Informe um link https válido.";
  return null;
}

export function MediaUploadForm({ propertyId, onDone }: { propertyId: string; onDone: () => void }) {
  const createAsset = useCreateMediaAsset(propertyId);
  const [kind, setKind] = useState<MediaKind>("video_decorado");
  const [mode, setMode] = useState<SourceMode>("arquivo");
  const [title, setTitle] = useState("Vídeo do apartamento decorado");
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const error = validationErrorOf(title, mode, file, url);
    setValidationError(error);
    if (error) return;
    await createAsset.mutateAsync({ kind, title: title.trim().slice(0, 120), file: mode === "arquivo" ? file : null, externalUrl: mode === "link" ? url.trim() : null });
    onDone();
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4 md:grid-cols-2">
      <Field label="Tipo" htmlFor="media-kind">
        <SelectInput id="media-kind" value={kind} onChange={(event) => setKind(event.target.value as MediaKind)}>
          {Object.entries(MEDIA_KIND_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Título" htmlFor="media-title">
        <TextInput id="media-title" value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} />
      </Field>
      <Field label="Origem" htmlFor="media-mode">
        <SelectInput id="media-mode" value={mode} onChange={(event) => setMode(event.target.value as SourceMode)}>
          <option value="arquivo">Enviar arquivo (até 50 MB)</option>
          <option value="link">Link (YouTube, Vimeo ou site da construtora)</option>
        </SelectInput>
      </Field>
      {mode === "arquivo" ? (
        <Field label="Arquivo" htmlFor="media-file">
          <TextInput id="media-file" type="file" accept={ACCEPT_BY_KIND[kind]} onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        </Field>
      ) : (
        <Field label="Link" htmlFor="media-url">
          <TextInput id="media-url" type="url" placeholder="https://" value={url} onChange={(event) => setUrl(event.target.value)} />
        </Field>
      )}
      {validationError || createAsset.error ? (
        <Alert tone="error" className="md:col-span-2">
          {validationError ?? errorMessageOf(createAsset.error)}
        </Alert>
      ) : null}
      <div className="flex justify-end gap-2 md:col-span-2">
        <Button variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={createAsset.isPending}>
          Salvar
        </Button>
      </div>
    </form>
  );
}
