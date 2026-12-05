import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useTheme } from '@/contexts/ThemeContext'
import { FloatingShapes, type PaletaCena } from './FloatingShapes'

const PALETAS: Record<'claro' | 'escuro', PaletaCena> = {
  claro: { azul: '#0a58aa', azulClaro: '#4b93e6', laranja: '#f7941d', particulas: '#0a58aa' },
  escuro: { azul: '#1f6fcc', azulClaro: '#84b9f5', laranja: '#fba543', particulas: '#b6d6ff' },
}

/**
 * Cena 3D leve (carregada sob demanda): renderiza somente quando visível,
 * com resolução limitada para preservar o desempenho (RNF09).
 */
export default function HeroScene({ compacta = false }: { compacta?: boolean }) {
  const { tema } = useTheme()
  const container = useRef<HTMLDivElement>(null)
  const [visivel, setVisivel] = useState(true)

  useEffect(() => {
    const el = container.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entrada]) => setVisivel(entrada.isIntersecting), { threshold: 0.05 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={container} className="size-full" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visivel ? 'always' : 'never'}
        camera={{ position: [0, 0, compacta ? 5.5 : 7], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={tema === 'escuro' ? 0.45 : 0.75} />
        <directionalLight position={[4, 5, 5]} intensity={1.3} />
        <pointLight position={[-4, -2, 3]} intensity={18} color="#f7941d" />
        <pointLight position={[3, 3, 2]} intensity={12} color="#4b93e6" />
        <FloatingShapes paleta={PALETAS[tema]} compacta={compacta} />
      </Canvas>
    </div>
  )
}
