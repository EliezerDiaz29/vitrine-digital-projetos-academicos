import { Component, lazy, Suspense, useMemo, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'

// O Three.js só é baixado quando a cena é exibida (code splitting).
const HeroScene = lazy(() => import('./HeroScene'))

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

/** Fallback estático (gradientes animados via CSS) para quem não tem WebGL ou prefere menos movimento. */
function FallbackEstatico() {
  return (
    <div className="relative size-full" aria-hidden>
      <div className="absolute top-1/2 left-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-senac-500 to-senac-800 opacity-80 blur-sm" />
      <div className="absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-laranja-400/70" />
      <div className="absolute top-[18%] left-[22%] size-10 rotate-12 rounded-lg bg-laranja-500/80" />
    </div>
  )
}

export function Scene3D({ compacta = false, className = '' }: { compacta?: boolean; className?: string }) {
  const reduzirMovimento = useReducedMotion()
  const webgl = useMemo(() => suportaWebGL(), [])
  const usar3D = webgl && !reduzirMovimento

  return (
    <div className={className}>
      {usar3D ? (
        <LimiteDeErro fallback={<FallbackEstatico />}>
          <Suspense fallback={<FallbackEstatico />}>
            <HeroScene compacta={compacta} />
          </Suspense>
        </LimiteDeErro>
      ) : (
        <FallbackEstatico />
      )}
    </div>
  )
}
