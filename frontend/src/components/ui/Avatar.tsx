/** Representação de uma pessoa sem foto. */
import { iniciais } from '@/utils/formatters'

// Degradês possíveis.
const CORES = ['from-senac-500 to-senac-700', 'from-laranja-400 to-laranja-600', 'from-emerald-400 to-emerald-600', 'from-violet-400 to-violet-600', 'from-sky-400 to-sky-600', 'from-rose-400 to-rose-600']

/** Avatar com iniciais e cor estável calculada a partir do nome. */
export function Avatar({ nome, tamanho = 'md' }: { nome: string; tamanho?: 'sm' | 'md' | 'lg' }) {
  // A soma dos caracteres escolhe sempre a mesma cor para o mesmo nome.
  const indice = [...nome].reduce((soma, c) => soma + c.charCodeAt(0), 0) % CORES.length
  const dimensao = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg' }[tamanho]
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-white shadow-sm ${CORES[indice]} ${dimensao}`}>
      {iniciais(nome)}
    </span>
  )
}
