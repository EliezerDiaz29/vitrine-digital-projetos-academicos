/** Persistência de estado no navegador. */
import { useCallback, useEffect, useState } from 'react'

/** Estado persistido no localStorage (sincronizado entre abas). */
export function useLocalStorage<T>(chave: string, valorInicial: T) {
  // Lê o valor salvo; se estiver ausente ou inválido, usa o inicial.
  const ler = useCallback((): T => {
    try {
      const salvo = localStorage.getItem(chave)
      return salvo ? (JSON.parse(salvo) as T) : valorInicial
    } catch {
      return valorInicial
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])

  // Grava a cada mudança.
  const [valor, setValor] = useState<T>(ler)

  // Salva no navegador.
  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor))
    } catch {
      /* armazenamento indisponível ou cheio */
    }
  }, [chave, valor])

  // Acompanha mudanças feitas em outras abas.
  useEffect(() => {
    const aoMudar = (e: StorageEvent) => {
      if (e.key === chave) setValor(ler())
    }
    window.addEventListener('storage', aoMudar)
    return () => window.removeEventListener('storage', aoMudar)
  }, [chave, ler])

  return [valor, setValor] as const
}
