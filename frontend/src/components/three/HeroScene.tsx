import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Sparkles } from '@react-three/drei'
import { ArrowDownWideNarrow, Layers, Shuffle } from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'
import { Bookshelf, BookStack, type PaletaEstante } from './Bookshelf'
import { embaralhar, LIVROS, ordenarPorAltura, ordenarPorArea } from './livros'

const PALETAS: Record<'claro' | 'escuro', PaletaEstante> = {
  claro: { madeira: '#c08a5a', madeiraEscura: '#9a6a40', fundo: '#e9dcc8', detalhe: '#e3b04b' },
  escuro: { madeira: '#7a5235', madeiraEscura: '#5c3c25', fundo: '#2a1f17', detalhe: '#f0c45c' },
}

const ACOES = [
  { rotulo: 'Por área', icone: Layers, ordenar: ordenarPorArea, aviso: 'Livros organizados por área do conhecimento.' },
  { rotulo: 'Por altura', icone: ArrowDownWideNarrow, ordenar: ordenarPorAltura, aviso: 'Livros organizados do maior para o menor.' },
  { rotulo: 'Embaralhar', icone: Shuffle, ordenar: embaralhar, aviso: 'Livros embaralhados.' },
]

/**
 * Cena 3D leve (carregada sob demanda): estante interativa na página inicial
 * ou pilha de livros flutuando (versão compacta). Só renderiza quando visível
 * e com resolução limitada, para preservar o desempenho (RNF09).
 */
export default function HeroScene({ compacta = false }: { compacta?: boolean }) {
  const { tema } = useTheme()
  const container = useRef<HTMLDivElement>(null)
  const [visivel, setVisivel] = useState(true)
  const [ordem, setOrdem] = useState(() => LIVROS.map((l) => l.id))
  const [aviso, setAviso] = useState('')
  const paleta = PALETAS[tema]

  useEffect(() => {
    const el = container.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entrada]) => setVisivel(entrada.isIntersecting), { threshold: 0.05 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={container} className="relative size-full">
      <div className={compacta ? 'absolute inset-0' : 'absolute inset-x-0 top-0 bottom-24'}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visivel ? 'always' : 'never'}
        camera={{ position: compacta ? [0, 0.6, 5.5] : [0, 0.55, 10.6], fov: compacta ? 42 : 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        // Permite rolar a página na vertical pelo celular sem atrapalhar o arraste lateral dos livros.
        style={{ touchAction: compacta ? 'auto' : 'pan-y' }}
        aria-hidden
      >
        <ambientLight intensity={tema === 'escuro' ? 0.55 : 0.85} />
        <directionalLight position={[3, 5, 6]} intensity={tema === 'escuro' ? 1.1 : 1.4} />
        <pointLight position={[-4, 2, 4]} intensity={14} color="#f7941d" />
        <pointLight position={[4, 1, 3]} intensity={10} color="#4b93e6" />
        {compacta ? (
          <>
            <BookStack detalhe={paleta.detalhe} />
            <Sparkles count={36} scale={6} size={2.5} speed={0.35} color={tema === 'escuro' ? '#b6d6ff' : '#0a58aa'} />
          </>
        ) : (
          <>
            <Bookshelf ordem={ordem} aoReordenar={setOrdem} paleta={paleta} />
            <ContactShadows position={[0, -1.62, 0]} opacity={tema === 'escuro' ? 0.6 : 0.35} scale={9} blur={2.4} far={3} />
          </>
        )}
      </Canvas>
      </div>

      {!compacta && (
        <div className="absolute inset-x-0 bottom-0 flex h-24 flex-col items-center justify-center gap-2">
          <p className="text-xs font-medium text-suave">Arraste os livros para organizar a estante</p>
          <div role="group" aria-label="Organizar a estante" className="vidro flex gap-1 rounded-full p-1 shadow-suave">
            {ACOES.map(({ rotulo, icone: Icone, ordenar, aviso: mensagem }) => (
              <button
                key={rotulo}
                type="button"
                onClick={() => {
                  setOrdem((atual) => ordenar(atual))
                  setAviso(mensagem)
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-texto transition hover:bg-senac-700 hover:text-white dark:hover:bg-senac-500"
              >
                <Icone className="size-3.5" aria-hidden />
                {rotulo}
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {aviso}
          </p>
        </div>
      )}
    </div>
  )
}
