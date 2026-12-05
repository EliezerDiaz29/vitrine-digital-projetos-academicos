import { useEffect, useState } from 'react'

/** Atrasa a atualização de um valor (ex.: pesquisa enquanto o usuário digita). */
export function useDebounce<T>(valor: T, atraso = 400): T {
  const [atrasado, setAtrasado] = useState(valor)
  useEffect(() => {
    const t = setTimeout(() => setAtrasado(valor), atraso)
    return () => clearTimeout(t)
  }, [valor, atraso])
  return atrasado
}
