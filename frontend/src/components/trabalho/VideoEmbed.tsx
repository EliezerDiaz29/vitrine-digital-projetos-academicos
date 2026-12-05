import { useState } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { youtubeEmbed } from '@/utils/formatters'

/**
 * Vídeo de apresentação (RF28). O iframe só é carregado após o clique
 * (facade), economizando dados e acelerando a página (RNF09).
 */
export function VideoEmbed({ url, titulo, capa }: { url: string; titulo: string; capa?: string }) {
  const [ativo, setAtivo] = useState(false)
  const embed = youtubeEmbed(url)

  if (!embed) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-primaria hover:underline">
        Assistir ao vídeo de apresentação <ExternalLink className="size-4" />
      </a>
    )
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-senac-950 shadow-elevada">
      {ativo ? (
        <iframe
          src={`${embed}?autoplay=1&rel=0`}
          title={`Vídeo de apresentação: ${titulo}`}
          className="size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setAtivo(true)} className="group absolute inset-0" aria-label={`Reproduzir vídeo: ${titulo}`}>
          {capa && <img src={capa} alt="" className="size-full object-cover opacity-60 transition group-hover:scale-105 group-hover:opacity-50" />}
          <span className="absolute inset-0 grid place-items-center">
            <span className="relative grid size-20 place-items-center rounded-full bg-laranja-500 text-white shadow-2xl transition group-hover:scale-110">
              <span className="absolute inset-0 animate-ping rounded-full bg-laranja-500/50" />
              <Play className="relative ml-1 size-8 fill-current" />
            </span>
          </span>
          <span className="absolute bottom-4 left-4 rounded-full bg-black/50 px-3 py-1 text-sm text-white backdrop-blur">Vídeo de apresentação</span>
        </button>
      )}
    </div>
  )
}
