import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { MathUtils, PerspectiveCamera, Plane, Vector3, type Group } from 'three'
import { AREAS_ESTANTE, LARGURA_FILEIRA, livro, ordemArrastando, posicoes } from './livros'

/** Cores da madeira da estante para cada tema. */
export interface PaletaEstante {
  madeira: string
  madeiraEscura: string
  fundo: string
  detalhe: string
}

const PROFUNDIDADE_LIVRO = 1.05
const BASE_Y = -1.15 // topo da prateleira inferior
const planoArrasto = new Plane(new Vector3(0, 0, 1), 0)
const ponto = new Vector3()

interface LivroProps {
  id: number
  alvoX: number
  arrastandoX: number | null
  emFoco: boolean
  aoIniciar: (id: number, deslocamento: number, e: ThreeEvent<PointerEvent>) => void
  aoFocar: (id: number | null) => void
  detalhe: string
}

/** Um livro na prateleira: desliza até a posição alvo, sai um pouco ao receber foco e segue o ponteiro ao ser arrastado. */
function Livro3D({ id, alvoX, arrastandoX, emFoco, aoIniciar, aoFocar, detalhe }: LivroProps) {
  const ref = useRef<Group>(null)
  const { altura, largura, area } = livro(id)
  const cor = AREAS_ESTANTE[area].cor
  const arrastando = arrastandoX !== null

  useFrame((_, delta) => {
    const g = ref.current
    if (!g) return
    const suavidade = 1 - Math.exp(-delta * (arrastando ? 22 : 10))
    g.position.x = MathUtils.lerp(g.position.x, arrastando ? arrastandoX! : alvoX, suavidade)
    g.position.y = MathUtils.lerp(g.position.y, BASE_Y + altura / 2 + (arrastando ? 0.28 : emFoco ? 0.08 : 0), suavidade)
    g.position.z = MathUtils.lerp(g.position.z, arrastando ? 0.55 : emFoco ? 0.3 : 0, suavidade)
    g.rotation.z = MathUtils.lerp(g.rotation.z, arrastando ? -0.12 : 0, suavidade)
  })

  return (
    <group ref={ref} position={[alvoX, BASE_Y + altura / 2, 0]}>
      <mesh
        castShadow
        onPointerDown={(e) => {
          e.stopPropagation()
          aoIniciar(id, e.point.x - (ref.current?.position.x ?? alvoX), e)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          aoFocar(id)
        }}
        onPointerOut={() => aoFocar(null)}
      >
        <boxGeometry args={[largura, altura, PROFUNDIDADE_LIVRO]} />
        <meshStandardMaterial color={cor} roughness={0.55} metalness={0.05} />
      </mesh>
      {/* Detalhes da lombada: faixas douradas e etiqueta */}
      {[altura / 2 - 0.16, -altura / 2 + 0.16].map((y) => (
        <mesh key={y} position={[0, y, PROFUNDIDADE_LIVRO / 2 + 0.002]}>
          <planeGeometry args={[largura * 0.9, 0.045]} />
          <meshStandardMaterial color={detalhe} metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, altura * 0.12, PROFUNDIDADE_LIVRO / 2 + 0.002]}>
        <planeGeometry args={[largura * 0.62, altura * 0.28]} />
        <meshStandardMaterial color="#fdf8ee" roughness={0.9} />
      </mesh>
      {emFoco && !arrastando && (
        <Html position={[0, altura / 2 + 0.28, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <span className="rounded-full bg-senac-950/85 px-3 py-1 text-xs font-semibold whitespace-nowrap text-white shadow-lg backdrop-blur">
            {AREAS_ESTANTE[area].nome}
          </span>
        </Html>
      )}
    </group>
  )
}

/** Estrutura de madeira da estante (duas prateleiras) com alguns objetos decorativos. */
function Estrutura({ paleta }: { paleta: PaletaEstante }) {
  const largura = LARGURA_FILEIRA + 0.5
  const espessura = 0.12
  const profundidade = 1.35
  const alturaTotal = 4.1
  const topoY = BASE_Y + 2.55

  const madeira = <meshStandardMaterial color={paleta.madeira} roughness={0.75} />
  const madeiraEscura = <meshStandardMaterial color={paleta.madeiraEscura} roughness={0.8} />

  return (
    <group>
      {/* Fundo */}
      <mesh position={[0, BASE_Y + alturaTotal / 2 - 0.3, -profundidade / 2]} receiveShadow>
        <boxGeometry args={[largura, alturaTotal, 0.06]} />
        <meshStandardMaterial color={paleta.fundo} roughness={0.9} />
      </mesh>
      {/* Laterais */}
      {[-1, 1].map((lado) => (
        <mesh key={lado} position={[lado * (largura / 2 + espessura / 2), BASE_Y + alturaTotal / 2 - 0.3, 0]} castShadow>
          <boxGeometry args={[espessura, alturaTotal + espessura, profundidade]} />
          {madeiraEscura}
        </mesh>
      ))}
      {/* Prateleira inferior, superior e tampo */}
      {[BASE_Y - espessura / 2, topoY - espessura / 2, BASE_Y + alturaTotal - 0.3].map((y) => (
        <mesh key={y} position={[0, y, 0]} receiveShadow castShadow>
          <boxGeometry args={[largura + espessura * 2, espessura, profundidade]} />
          {madeira}
        </mesh>
      ))}
      {/* Base */}
      <mesh position={[0, BASE_Y - 0.35, 0.02]}>
        <boxGeometry args={[largura + espessura * 2, 0.5, profundidade]} />
        {madeiraEscura}
      </mesh>

      {/* Decoração da prateleira superior: livros deitados, livro inclinado e um globo */}
      {[
        { cor: AREAS_ESTANTE[5].cor, w: 1.05, y: 0 },
        { cor: AREAS_ESTANTE[1].cor, w: 0.95, y: 1 },
        { cor: AREAS_ESTANTE[0].cor, w: 0.85, y: 2 },
      ].map((l) => (
        <mesh key={l.y} position={[-largura / 2 + 0.75, topoY + 0.09 + l.y * 0.18, 0]} rotation={[0, 0.08 * (l.y - 1), 0]}>
          <boxGeometry args={[l.w, 0.17, 0.8]} />
          <meshStandardMaterial color={l.cor} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0.15, topoY + 0.72, -0.05]} rotation={[0, 0, -0.32]}>
        <boxGeometry args={[0.3, 1.45, 0.95]} />
        <meshStandardMaterial color={AREAS_ESTANTE[2].cor} roughness={0.6} />
      </mesh>
      <group position={[largura / 2 - 0.65, topoY, 0]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.22, 0.28, 0.1, 24]} />
          <meshStandardMaterial color={paleta.detalhe} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.3, 8]} />
          <meshStandardMaterial color={paleta.detalhe} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.72, 0]} rotation={[0.3, 0, 0.4]}>
          <sphereGeometry args={[0.42, 32, 32]} />
          <meshStandardMaterial color="#1f6fcc" roughness={0.4} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Ajusta a distância da câmera para a estante caber inteira no canvas,
 * aproveitando o espaço tanto em telas largas quanto no celular.
 */
function EnquadrarCamera({ largura, altura, centroY }: { largura: number; altura: number; centroY: number }) {
  const { camera, size } = useThree()
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const vfov = MathUtils.degToRad(camera.fov)
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * (size.width / size.height))
    const distancia = Math.max(largura / 2 / Math.tan(hfov / 2), altura / 2 / Math.tan(vfov / 2)) + 0.8
    camera.position.set(0, centroY, distancia)
    camera.lookAt(0, centroY, 0)
    camera.updateProjectionMatrix()
  }, [camera, size, largura, altura, centroY])
  return null
}

interface BookshelfProps {
  ordem: number[]
  aoReordenar: (ordem: number[]) => void
  paleta: PaletaEstante
}

/** Estante interativa: arraste os livros para reorganizá-los. */
export function Bookshelf({ ordem, aoReordenar, paleta }: BookshelfProps) {
  const grupo = useRef<Group>(null)
  const [foco, setFoco] = useState<number | null>(null)
  const [arrasto, setArrasto] = useState<{ id: number; x: number; deslocamento: number } | null>(null)

  const ordemExibida = useMemo(() => (arrasto ? ordemArrastando(ordem, arrasto.id, arrasto.x) : ordem), [ordem, arrasto])
  const alvos = useMemo(() => posicoes(ordemExibida), [ordemExibida])
  const limite = LARGURA_FILEIRA / 2

  // Leve parallax com o mouse (desligado durante o arrasto).
  useFrame((state, delta) => {
    const g = grupo.current
    if (!g) return
    const s = 1 - Math.exp(-delta * 4)
    g.rotation.y = MathUtils.lerp(g.rotation.y, arrasto ? 0 : state.pointer.x * 0.12, s)
    g.rotation.x = MathUtils.lerp(g.rotation.x, arrasto ? 0 : -state.pointer.y * 0.05, s)
  })

  const iniciar = (id: number, deslocamento: number, e: ThreeEvent<PointerEvent>) => {
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    document.body.style.cursor = 'grabbing'
    setArrasto({ id, deslocamento, x: alvos.get(id)! })
  }

  const mover = (e: ThreeEvent<PointerEvent>) => {
    if (!arrasto || !e.ray.intersectPlane(planoArrasto, ponto)) return
    setArrasto({ ...arrasto, x: MathUtils.clamp(ponto.x - arrasto.deslocamento, -limite, limite) })
  }

  const soltar = (e: ThreeEvent<PointerEvent>) => {
    if (!arrasto) return
    ;(e.target as Element).releasePointerCapture?.(e.pointerId)
    document.body.style.cursor = foco ? 'grab' : 'auto'
    aoReordenar(ordemExibida)
    setArrasto(null)
  }

  const focar = (id: number | null) => {
    if (arrasto) return
    setFoco(id)
    document.body.style.cursor = id ? 'grab' : 'auto'
  }

  return (
    <group ref={grupo} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
      <EnquadrarCamera largura={LARGURA_FILEIRA + 1.1} altura={4.7} centroY={BASE_Y + 1.75} />
      <Estrutura paleta={paleta} />
      {ordem.map((id) => (
        <Livro3D
          key={id}
          id={id}
          alvoX={alvos.get(id)!}
          arrastandoX={arrasto?.id === id ? arrasto.x : null}
          emFoco={foco === id}
          aoIniciar={iniciar}
          aoFocar={focar}
          detalhe={paleta.detalhe}
        />
      ))}
    </group>
  )
}

/** Pilha de livros flutuando (versão compacta usada no login e na página 404). */
export function BookStack({ detalhe }: { detalhe: string }) {
  const grupo = useRef<Group>(null)
  useFrame((state, delta) => {
    const g = grupo.current
    if (!g) return
    g.rotation.y += delta * 0.25
    g.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.12
    g.rotation.x = MathUtils.lerp(g.rotation.x, -state.pointer.y * 0.25 + 0.15, 0.05)
  })
  const pilha = [
    { area: 0, w: 2.1, d: 1.5, h: 0.34, r: 0 },
    { area: 1, w: 1.95, d: 1.4, h: 0.3, r: 0.18 },
    { area: 2, w: 2.0, d: 1.45, h: 0.36, r: -0.12 },
    { area: 5, w: 1.8, d: 1.3, h: 0.28, r: 0.3 },
    { area: 4, w: 1.7, d: 1.25, h: 0.32, r: 0.05 },
  ]
  let y = -0.8
  return (
    <group ref={grupo}>
      {pilha.map((l, i) => {
        y += l.h / 2
        const posicaoY = y
        y += l.h / 2 + 0.01
        return (
          <group key={i} position={[0, posicaoY, 0]} rotation={[0, l.r, 0]}>
            <mesh>
              <boxGeometry args={[l.w, l.h, l.d]} />
              <meshStandardMaterial color={AREAS_ESTANTE[l.area].cor} roughness={0.55} />
            </mesh>
            {/* páginas */}
            <mesh position={[0.04, 0, 0]}>
              <boxGeometry args={[l.w - 0.06, l.h * 0.78, l.d + 0.004]} />
              <meshStandardMaterial color="#fbf6ea" roughness={0.95} />
            </mesh>
            <mesh position={[-l.w / 2 - 0.001, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[l.d * 0.8, 0.04]} />
              <meshStandardMaterial color={detalhe} metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
