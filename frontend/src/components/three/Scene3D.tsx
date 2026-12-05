/** Carregador da cena 3D, com alternativa estática. */
import { Component, lazy, Suspense, useMemo, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'

// O Three.js só é baixado quando a cena é exibida (code splitting).
const HeroScene = lazy(() => import('./HeroScene'))

// Testa se o navegador consegue desenhar em 3D.
function suportaWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
}

/** Se o WebGL falhar em tempo de execução, mostra o fallback em vez de quebrar a página. */
class LimiteDeErro extends Component<{ fallback: ReactNode; children: ReactNode }, { erro: boolean }> {
  state = { erro: false }
  static getDerivedStateFromError() {
    return { erro: true }
  }
  render() {
    return this.state.erro ? this.props.fallback : this.props.children
  }
}

/** Fallback estático (estante em CSS) para quem não tem WebGL ou prefere menos movimento. */
const LOMBADAS = [
  ['#f7941d', 70], ['#0a58aa', 92], ['#16a34a', 64], ['#9333ea', 84], ['#0891b2', 88],
  ['#0a58aa', 72], ['#dc2626', 80], ['#9333ea', 95], ['#f7941d', 66], ['#16a34a', 86],
] as const

function FallbackEstatico({ compacta = false }: { compacta?: boolean }) {
  return (
    <div className="flex size-full items-center justify-center" aria-hidden>
      <div className={`rounded-md border-x-[10px] border-b-[14px] border-[#8d5f3a] bg-[#2c3f5c] px-3 pt-6 shadow-elevada dark:bg-[#2a1f17] ${compacta ? 'scale-75' : ''}`}>
        <div className="flex items-end gap-1">
          {LOMBADAS.map(([cor, altura], i) => (
            <span key={i} className="block w-5 rounded-t-sm" style={{ backgroundColor: cor, height: `${altura * 1.6}px` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

// Decide entre a cena interativa e a versão estática.
export function Scene3D({ compacta = false, className = '' }: { compacta?: boolean; className?: string }) {
  const reduzirMovimento = useReducedMotion()
  const webgl = useMemo(() => suportaWebGL(), [])
  const usar3D = webgl && !reduzirMovimento

  return (
    <div className={className}>
      {usar3D ? (
        <LimiteDeErro fallback={<FallbackEstatico compacta={compacta} />}>
          <Suspense fallback={<FallbackEstatico compacta={compacta} />}>
            <HeroScene compacta={compacta} />
          </Suspense>
        </LimiteDeErro>
      ) : (
        <FallbackEstatico compacta={compacta} />
      )}
    </div>
  )
}
