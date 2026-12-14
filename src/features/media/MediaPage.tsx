import { ExternalLink, FileText, Film, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Badge } from "@/components/ui/display.tsx";
import { Alert, EmptyState, LoadingState, Spinner } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Modal } from "@/components/ui/Modal.tsx";
import { formatDate } from "@/lib/format.ts";
import { useSignedFileUrl } from "@/lib/storage.ts";
import { usePropertyOutlet } from "@/features/properties/property-outlet.ts";
import type { MediaAssetRow } from "@shared/database.types.ts";
import { useDeleteMediaAsset, useMediaAssets } from "./media-queries.ts";
import { MEDIA_KIND_LABELS } from "./media-labels.ts";
import { MediaUploadForm } from "./MediaUploadForm.tsx";
import { externalVideoSource } from "./video-embed.ts";

const VIDEO_EXTENSIONS = /\.(mp4|webm|mov)$/i;
const IMAGE_EXTENSIONS = /\.(png|jpe?g|webp)$/i;

function StoredMediaPreview({ asset }: { asset: MediaAssetRow }) {
  const signedUrl = useSignedFileUrl("media", asset.storage_path);
  if (signedUrl.isPending) return <Spinner className="m-auto size-6" />;
  if (!signedUrl.data) return <p className="text-sm text-stone-500">Não foi possível carregar o arquivo.</p>;
  const path = asset.storage_path ?? "";
  if (VIDEO_EXTENSIONS.test(path)) return <video src={signedUrl.data} controls preload="metadata" className="aspect-video w-full rounded-lg bg-black" />;
  if (IMAGE_EXTENSIONS.test(path)) return <img src={signedUrl.data} alt={asset.title} className="aspect-video w-full rounded-lg object-cover" />;
  return (
    <a href={signedUrl.data} target="_blank" rel="noreferrer" className="flex aspect-video items-center justify-center gap-2 rounded-lg bg-stone-100 text-sm text-brand-800">
      <FileText className="size-5" /> Abrir documento
    </a>
  );
}

function ExternalMediaPreview({ asset }: { asset: MediaAssetRow }) {
  const source = externalVideoSource(asset.external_url ?? "");
  if (!source) return <p className="text-sm text-stone-500">Link inválido.</p>;
  if (source.type === "iframe") {
    return (
      <iframe
        src={source.src}
        title={asset.title}
        className="aspect-video w-full rounded-lg"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }
  if (source.type === "video") return <video src={source.src} controls preload="metadata" className="aspect-video w-full rounded-lg bg-black" />;
  return (
    <a href={source.src} target="_blank" rel="noreferrer" className="flex aspect-video items-center justify-center gap-2 rounded-lg bg-stone-100 text-sm text-brand-800">
      <ExternalLink className="size-5" /> Abrir link
    </a>
  );
}

function MediaCard({ asset, canEdit, onDelete }: { asset: MediaAssetRow; canEdit: boolean; onDelete: () => void }) {
  return (
    <Card className="flex flex-col gap-3">
      {asset.storage_path ? <StoredMediaPreview asset={asset} /> : <ExternalMediaPreview asset={asset} />}
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <p className="font-medium text-stone-900">{asset.title}</p>
          <p className="text-xs text-stone-500">Adicionado em {formatDate(asset.created_at.slice(0, 10))}</p>
        </div>
        <Badge tone={asset.kind === "video_decorado" ? "brand" : "neutral"}>{MEDIA_KIND_LABELS[asset.kind]}</Badge>
        {canEdit ? <Button variant="ghost" size="sm" aria-label={`Excluir ${asset.title}`} icon={<Trash2 className="size-4" />} onClick={onDelete} /> : null}
      </div>
    </Card>
  );
}

export function MediaPage() {
  const { property, canEdit } = usePropertyOutlet();
  const assets = useMediaAssets(property.id);
  const deleteAsset = useDeleteMediaAsset(property.id);
  const [isFormOpen, setIsFormOpen] = useState(false);

  if (assets.isPending) return <LoadingState />;

  return (
    <div className="flex flex-col gap-6">
      {assets.error || deleteAsset.error ? <Alert tone="error">{errorMessageOf(assets.error ?? deleteAsset.error)}</Alert> : null}
      <Card>
        <CardHeader
          title="Vídeos, fotos e documentos"
          description="Guarde o vídeo do decorado, fotos da obra, memorial descritivo e o que mais quiser lembrar do seu imóvel."
          actions={
            canEdit ? (
              <Button icon={<Plus className="size-4" />} onClick={() => setIsFormOpen(true)}>
                Adicionar
              </Button>
            ) : null
          }
        />
      </Card>
      {assets.data?.length === 0 ? (
        <EmptyState
          icon={<Film className="size-6" />}
          title="Nenhuma mídia ainda"
          description="Se a construtora enviou o vídeo do apartamento decorado, guarde aqui — ele ajuda a imaginar os móveis e conferir acabamentos na entrega."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {(assets.data ?? []).map((asset) => (
            <MediaCard key={asset.id} asset={asset} canEdit={canEdit} onDelete={() => window.confirm(`Excluir "${asset.title}"?`) && deleteAsset.mutate(asset)} />
          ))}
        </div>
      )}
      <Modal title="Adicionar mídia" isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} wide>
        <MediaUploadForm propertyId={property.id} onDone={() => setIsFormOpen(false)} />
      </Modal>
    </div>
  );
}
