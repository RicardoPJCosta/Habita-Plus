"use client";

import { useState, useTransition, useRef } from "react";
import { addReportResponse } from "./actions";
import { toast } from "sonner";
import { Send, ImagePlus, X, Loader2 } from "lucide-react";

interface ExistingResponse {
  id: string;
  createdAt: string;
  text: string | null;
  photos: string[];
}

interface Props {
  reportId: string;
  existingResponses: ExistingResponse[];
}

export default function ResponseForm({ reportId, existingResponses }: Props) {
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    const newPhotos: string[] = [];
    const newPreviews: string[] = [];
    for (const file of Array.from(files)) {
      newPreviews.push(URL.createObjectURL(file));
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      if (res.ok) {
        const { url } = await res.json();
        newPhotos.push(url);
      } else {
        toast.error("Erro ao carregar foto.");
      }
    }
    setUploading(false);
    setPhotos((p) => [...p, ...newPhotos]);
    setPreviews((p) => [...p, ...newPreviews]);
  }

  function removePhoto(index: number) {
    setPhotos((p) => p.filter((_, i) => i !== index));
    setPreviews((p) => p.filter((_, i) => i !== index));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await addReportResponse(reportId, text, photos);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Resposta enviada.");
        setText("");
        setPhotos([]);
        setPreviews([]);
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Existing responses */}
      {existingResponses.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            {existingResponses.length === 1 ? "1 resposta" : `${existingResponses.length} respostas`}
          </p>
          {existingResponses.map((r) => (
            <div key={r.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
              <p className="text-xs text-slate-400">
                {new Date(r.createdAt).toLocaleString("pt-PT", {
                  day: "2-digit", month: "short", year: "numeric",
                  hour: "2-digit", minute: "2-digit",
                })}
              </p>
              {r.text && <p className="text-sm text-slate-700 whitespace-pre-wrap">{r.text}</p>}
              {r.photos.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {r.photos.map((url, i) => (
                    <a key={i} href={`/api/photo?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/api/photo?url=${encodeURIComponent(url)}`} alt="" className="w-16 h-16 object-cover rounded border border-slate-200 hover:opacity-80 transition-opacity" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New response form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Nova resposta</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escreve uma resposta ao cidadão..."
          rows={3}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* Photo previews */}
        {previews.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {previews.map((src, i) => (
              <div key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="w-16 h-16 object-cover rounded border border-slate-200" />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-600 hover:bg-slate-50 transition-colors"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
            Adicionar fotos
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="submit"
            disabled={isPending || uploading || (!text.trim() && photos.length === 0)}
            className="ml-auto flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Enviar resposta
          </button>
        </div>
      </form>
    </div>
  );
}
