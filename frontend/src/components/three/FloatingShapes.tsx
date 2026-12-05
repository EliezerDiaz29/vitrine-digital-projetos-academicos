import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei'
import type { Group, Mesh } from 'three'

export interface PaletaCena {
  azul: string
  azulClaro: string
  laranja: string
  particulas: string
}

/** Grupo de formas geométricas flutuantes nas cores do Senac. */
export function FloatingShapes({ paleta, compacta = false }: { paleta: PaletaCena; compacta?: boolean }) {
  const grupo = useRef<Group>(null)
  const anel = useRef<Mesh>(null)

  // Parallax suave seguindo o ponteiro do mouse + rotação contínua do anel.
  useFrame((state, delta) => {
    if (grupo.current) {
      grupo.current.rotation.y += (state.pointer.x * 0.35 - grupo.current.rotation.y) * 0.04
      grupo.current.rotation.x += (-state.pointer.y * 0.2 - grupo.current.rotation.x) * 0.04
    }
    if (anel.current) {
      anel.current.rotation.x += delta * 0.25
      anel.current.rotation.y += delta * 0.18
    }
  })

  if (compacta) {
    return (
      <group ref={grupo}>
        <Float speed={1.6} rotationIntensity={1.2} floatIntensity={1.4}>
          <mesh>
            <icosahedronGeometry args={[1.4, 1]} />
            <meshStandardMaterial color={paleta.azulClaro} wireframe />
          </mesh>
        </Float>
        <Float speed={2.2} floatIntensity={2}>
          <mesh position={[1.6, 1, -0.5]}>
            <sphereGeometry args={[0.32, 32, 32]} />
            <meshStandardMaterial color={paleta.laranja} roughness={0.25} metalness={0.2} />
          </mesh>
        </Float>
        <Sparkles count={40} scale={6} size={2.5} speed={0.35} color={paleta.particulas} />
      </group>
    )
  }

  return (
    <group ref={grupo}>
      {/* Esfera central "líquida" */}
      <Float speed={1.4} rotationIntensity={0.6} floatIntensity={1.2}>
        <mesh position={[0.4, 0, 0]} scale={1.55}>
          <icosahedronGeometry args={[1, 24]} />
          <MeshDistortMaterial color={paleta.azul} distort={0.38} speed={1.6} roughness={0.15} metalness={0.35} />
        </mesh>
      </Float>

      {/* Anel orbitando */}
      <mesh ref={anel} position={[0.4, 0, 0]}>
        <torusGeometry args={[2.45, 0.035, 16, 120]} />
        <meshStandardMaterial color={paleta.laranja} emissive={paleta.laranja} emissiveIntensity={0.35} />
      </mesh>

      <Float speed={2.4} rotationIntensity={1.6} floatIntensity={2}>
        <mesh position={[-2.2, 1.3, -0.6]} scale={0.55}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={paleta.laranja} roughness={0.3} metalness={0.25} flatShading />
        </mesh>
      </Float>

      <Float speed={1.8} rotationIntensity={2} floatIntensity={1.6}>
        <mesh position={[2.6, -1.4, -0.4]} scale={0.42}>
          <torusKnotGeometry args={[1, 0.32, 96, 12]} />
          <meshStandardMaterial color={paleta.azulClaro} roughness={0.2} metalness={0.4} />
        </mesh>
      </Float>

      <Float speed={2} floatIntensity={2.4}>
        <mesh position={[-1.7, -1.6, 0.4]} scale={0.32}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={paleta.azulClaro} wireframe />
        </mesh>
      </Float>

      <Float speed={3} floatIntensity={3}>
        <mesh position={[2.2, 1.8, -1]} scale={0.18}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color={paleta.laranja} />
        </mesh>
      </Float>

      <Sparkles count={70} scale={[9, 6, 4]} size={2.2} speed={0.3} color={paleta.particulas} />
    </group>
  )
}
