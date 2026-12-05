/**
 * Vídeo de alunos exibido no login. Roda mudo e em repetição, pode ser pausado
 * e fica parado para quem pede menos animação no sistema.
 */
import { useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

export function VideoAlunos({ className = '' }: { className?: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [tocando, setTocando] = useState(false)
  // Lido uma única vez: decide se o vídeo começa sozinho.
  const [semAnimacao] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  /** Alterna entre tocar e pausar; o estado do botão vem dos eventos do próprio vídeo. */
  const alternar = () => {
    const elemento = video.current
    if (!elemento) return
    if (tocando) elemento.pause()
    else void elemento.play()
  }

  return (
    <div className={`relative isolate overflow-hidden bg-senac-950 ${className}`}>
      {/* Decorativo: sem som e escondido dos leitores de tela. A imagem aparece enquanto carrega. */}
      <video
        ref={video}
        className="absolute inset-0 -z-10 size-full object-cover"
        src="/midia/alunos.mp4"
        poster="/midia/alunos.jpg"
        autoPlay={!semAnimacao}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
        tabIndex={-1}
        onPlay={() => setTocando(true)}
        onPause={() => setTocando(false)}
      />
      {/* Sombra azul na base para o texto continuar legível sobre qualquer cena. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-senac-950/90 via-senac-950/25 to-transparent" aria-hidden />

      <p className="absolute bottom-4 left-5 max-w-[calc(100%-5rem)] font-display text-lg leading-snug font-semibold text-balance text-white lg:bottom-8 lg:left-8 lg:text-3xl">
        Projetos feitos por quem estuda aqui.
      </p>
      <button
        type="button"
        onClick={alternar}
        // Com o mouse ou o toque, não tira o foco do campo (evita o aviso de campo vazio).
        onMouseDown={(e) => e.preventDefault()}
        className="absolute right-4 bottom-4 grid size-10 place-items-center rounded-full border border-white/25 bg-senac-950/40 text-white backdrop-blur transition hover:bg-senac-950/70 lg:right-6 lg:bottom-6"
        aria-label={tocando ? 'Pausar vídeo' : 'Reproduzir vídeo'}
      >
        {tocando ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
      </button>
    </div>
  )
}
