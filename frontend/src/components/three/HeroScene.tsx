import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Sparkles } from '@react-three/drei'
import { ArrowDownWideNarrow, Layers, Shuffle } from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'
import { Bookshelf, BookStack, type PaletaEstante } from './Bookshelf'
import { AREAS_ESTANTE, embaralhar, livro, LIVROS, ordenarPorAltura, ordenarPorArea } from './livros'

// Cores da estante em cada tema.
const PALETAS: Record<'claro' | 'escuro', PaletaEstante> = {
  claro: { madeira: '#b98356', madeiraEscura: '#8d5f3a', fundo: '#2c3f5c', detalhe: '#f2c565' },
  escuro: { madeira: '#80573a', madeiraEscura: '#5f3f28', fundo: '#152238', detalhe: '#f0c45c' },
}

// Botões que reorganizam os livros.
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
  const [selecionado, setSelecionado] = useState<number | null>(null)
  const area = selecionado ? AREAS_ESTANTE[livro(selecionado).area] : null
  // Paleta do tema atual.
  const paleta = PALETAS[tema]

  // Pausa o desenho quando a cena sai da tela.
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
      {/* Área de desenho 3D. */}
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        frameloop={visivel ? 'always' : 'never'}
        camera={{ position: compacta ? [0, 0.6, 5.5] : [0, 0.55, 10.6], fov: compacta ? 42 : 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        // Permite rolar a página na vertical pelo celular sem atrapalhar o arraste lateral dos livros.
        style={{ touchAction: compacta ? 'auto' : 'pan-y' }}
        aria-hidden
      >
        {/* Iluminação: ambiente, luz principal e toques de laranja e azul. */}
        <ambientLight intensity={tema === 'escuro' ? 0.55 : 0.85} />
        <directionalLight position={[3, 5, 6]} intensity={tema === 'escuro' ? 1.3 : 1.8} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
        <pointLight position={[-4, 2, 4]} intensity={14} color="#f7941d" />
        <pointLight position={[4, 1, 3]} intensity={10} color="#4b93e6" />
        {compacta ? (
          <>
            <BookStack detalhe={paleta.detalhe} />
            <Sparkles count={36} scale={6} size={2.5} speed={0.35} color={tema === 'escuro' ? '#b6d6ff' : '#0a58aa'} />
          </>
        ) : (
          <>
            <Bookshelf ordem={ordem} aoReordenar={setOrdem} paleta={paleta} selecionado={selecionado} aoSelecionar={setSelecionado} />
            <ContactShadows position={[0, -1.62, 0]} opacity={tema === 'escuro' ? 0.6 : 0.35} scale={9} blur={2.4} far={3} />
          </>
        )}
      </Canvas>
      </div>

      {/* Controles abaixo da estante. */}
      {!compacta && (
        <div className="absolute inset-x-0 bottom-0 flex h-24 flex-col items-center justify-center gap-2">
          {area ? (
            <Link to={`/vitrine?area=${area.slug}`} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-senac-950">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: area.cor }} aria-hidden />
              Ver trabalhos de {area.nome}
            </Link>
          ) : (
            <p className="py-1.5 text-center text-sm text-senac-100">Toque em um livro para ver a área ou arraste para organizar</p>
          )}
          <div role="group" aria-label="Organizar a estante" className="flex gap-1 rounded-full border border-white/20 bg-white/10 p-1 backdrop-blur">
            {ACOES.map(({ rotulo, icone: Icone, ordenar, aviso: mensagem }) => (
              <button
                key={rotulo}
                type="button"
                onClick={() => {
                  setOrdem((atual) => ordenar(atual))
                  setAviso(mensagem)
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-white hover:text-senac-800"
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
