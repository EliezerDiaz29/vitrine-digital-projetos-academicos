import { useCallback, useState } from 'react'

export type Validador<T> = (valor: unknown, valores: T) => string | undefined
export type Regras<T> = Partial<Record<keyof T, Validador<T>[]>>

/** Validadores reutilizáveis (RNF07). Cada um devolve a mensagem de erro ou undefined. */
export const validar = {
  obrigatorio:
    (msg = 'Campo obrigatório.') =>
    (v: unknown) =>
      v === undefined || v === null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length) ? msg : undefined,
  minimo: (n: number, msg?: string) => (v: unknown) =>
    typeof v === 'string' && v.trim() && v.trim().length < n ? (msg ?? `Mínimo de ${n} caracteres.`) : undefined,
  maximo: (n: number, msg?: string) => (v: unknown) =>
    typeof v === 'string' && v.length > n ? (msg ?? `Máximo de ${n} caracteres.`) : undefined,
  email:
    (msg = 'Informe um e-mail válido.') =>
    (v: unknown) =>
      typeof v === 'string' && v.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? msg : undefined,
  url:
    (msg = 'Informe uma URL válida (https://...).') =>
    (v: unknown) =>
      typeof v === 'string' && v.trim() && !/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v.trim()) ? msg : undefined,
  verdadeiro: (msg: string) => (v: unknown) => (v === true ? undefined : msg),
  senhaForte:
    (msg = 'Use ao menos 8 caracteres, com letras e números.') =>
    (v: unknown) =>
      typeof v === 'string' && v && !(v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)) ? msg : undefined,
  maxItens: (n: number, msg: string) => (v: unknown) => (Array.isArray(v) && v.length > n ? msg : undefined),
}

/** Estado de formulário com validação por campo e integração com erros da API. */
export function useForm<T extends Record<string, unknown>>(inicial: T, regras: Regras<T> = {}) {
  const [valores, setValores] = useState<T>(inicial)
  const [erros, setErros] = useState<Partial<Record<keyof T | string, string>>>({})

  const validarCampo = useCallback(
    (campo: keyof T, todos: T) => {
      for (const regra of regras[campo] ?? []) {
        const erro = regra(todos[campo], todos)
        if (erro) return erro
      }
      return undefined
    },
    [regras],
  )

  const definir = useCallback(
    <K extends keyof T>(campo: K, valor: T[K]) => {
      setValores((atual) => {
        const proximo = { ...atual, [campo]: valor }
        // Revalida o campo apenas se ele já exibia erro (feedback imediato ao corrigir).
        setErros((e) => (e[campo] ? { ...e, [campo]: validarCampo(campo, proximo) } : e))
        return proximo
      })
    },
    [validarCampo],
  )

  /** Props prontas para inputs de texto: value, onChange, onBlur e erro. */
  const campo = <K extends keyof T>(nome: K) => ({
    name: String(nome),
    value: (valores[nome] ?? '') as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => definir(nome, e.target.value as T[K]),
    onBlur: () => setErros((e) => ({ ...e, [nome]: validarCampo(nome, valores) })),
    erro: erros[nome],
  })

  const validarTudo = () => {
    const novos: Partial<Record<keyof T, string>> = {}
    ;(Object.keys(regras) as (keyof T)[]).forEach((c) => {
      const erro = validarCampo(c, valores)
      if (erro) novos[c] = erro
    })
    setErros(novos)
    return Object.keys(novos).length === 0
  }

  return {
    valores,
    erros,
    definir,
    campo,
    validarTudo,
    setErros,
    redefinir: (novos: T = inicial) => {
      setValores(novos)
      setErros({})
    },
  }
}
