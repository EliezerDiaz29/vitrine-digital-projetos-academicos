/** Carregamento de dados assíncronos. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type DependencyList } from 'react'
import { mensagemDeErro } from '@/services/api'

// Estado interno; a chave identifica a qual pedido pertence o resultado.
interface Estado<T> {
  chave: string | null
  dados: T | null
  erro: string | null
  status: number | null
}

// O que o hook devolve.
export interface EstadoAsync<T> {
  dados: T | null
  carregando: boolean
  erro: string | null
  status: number | null
  recarregar: () => void
  setDados: (atualizar: T | null | ((atual: T | null) => T | null)) => void
}

/**
 * Executa uma função assíncrona (normalmente uma chamada à API) sempre que
 * as dependências mudam, controlando carregamento e erro.
 * - Mantém os dados anteriores enquanto recarrega (evita "piscar" a tela).
 * - Ignora respostas de requisições antigas (condição de corrida).
 */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList = []): EstadoAsync<T> {
  const [versao, setVersao] = useState(0)
  const [estado, setEstado] = useState<Estado<T>>({ chave: null, dados: null, erro: null, status: null })
  const fnRef = useRef(fn)
  // Muda quando as dependências mudam ou quando se pede recarga.
  const chave = JSON.stringify([deps, versao])

  useLayoutEffect(() => {
    fnRef.current = fn
  })

  // Executa a função e descarta respostas atrasadas.
  useEffect(() => {
    let ativo = true
    fnRef.current().then(
      (dados) => {
        if (ativo) setEstado({ chave, dados, erro: null, status: 200 })
      },
      (e: unknown) => {
        if (!ativo) return
        const status = (e as { response?: { status?: number } })?.response?.status ?? null
        setEstado((atual) => ({ chave, dados: atual.dados, erro: mensagemDeErro(e), status }))
      },
    )
    return () => {
      ativo = false
    }
  }, [chave])

  // Refaz o pedido.
  const recarregar = useCallback(() => setVersao((v) => v + 1), [])

  // Permite alterar os dados localmente.
  const setDados = useCallback<EstadoAsync<T>['setDados']>((atualizar) => {
    setEstado((atual) => ({
      ...atual,
      dados: typeof atualizar === 'function' ? (atualizar as (a: T | null) => T | null)(atual.dados) : atualizar,
    }))
  }, [])

  return {
    dados: estado.dados,
    carregando: estado.chave !== chave,
    erro: estado.chave === chave ? estado.erro : null,
    status: estado.status,
    recarregar,
    setDados,
  }
}
