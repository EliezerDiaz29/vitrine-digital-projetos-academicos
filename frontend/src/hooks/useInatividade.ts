/** Vigia o tempo sem uso de quem está logado, avisa antes e encerra a sessão. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { TOKEN_KEY } from '@/services/api'
import { authService } from '@/services/authService'
import { definirLimite, limiteInatividade, registrarAtividade, sessaoVencida, ultimaAtividade } from '@/utils/sessao'

/** Antecedência do aviso, em milissegundos. */
export const ANTECEDENCIA_AVISO = 60_000

/** Intervalo mínimo entre duas renovações do token. */
const INTERVALO_RENOVACAO = 60_000

/** Ações que contam como uso do sistema. */
const EVENTOS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'] as const

/**
 * @param ativo há um usuário logado
 * @param aoVencer chamado quando o limite sem uso é atingido
 * @param aoPerderToken chamado quando a sessão foi encerrada em outra aba
 */
export function useInatividade(ativo: boolean, aoVencer: () => void, aoPerderToken: () => void) {
  const [segundosRestantes, setSegundos] = useState<number | null>(null)
  const avisando = useRef(false)
  const renovadoEm = useRef(0)

  /** Pede um token novo, sem exceder uma chamada por intervalo. */
  const renovar = useCallback((forcar = false) => {
    if (!forcar && Date.now() - renovadoEm.current < INTERVALO_RENOVACAO) return
    renovadoEm.current = Date.now()
    authService
      .renovar()
      .then(({ token, inatividadeMinutos }) => {
        // Ignora a resposta se a pessoa saiu enquanto o pedido estava em andamento.
        if (!localStorage.getItem(TOKEN_KEY)) return
        localStorage.setItem(TOKEN_KEY, token)
        definirLimite(inatividadeMinutos)
      })
      // Uma recusa (401) já é tratada pelo cliente HTTP; falhas de rede são tentadas depois.
      .catch(() => {})
  }, [])

  /** Resposta ao botão "Continuar conectado". */
  const continuar = useCallback(() => {
    avisando.current = false
    setSegundos(null)
    registrarAtividade()
    renovar(true)
  }, [renovar])

  useEffect(() => {
    if (!ativo) return
    if (!ultimaAtividade()) registrarAtividade()
    let registradoEm = 0

    /** Confere o relógio: encerra, avisa ou não faz nada. */
    const conferir = () => {
      if (!localStorage.getItem(TOKEN_KEY)) return aoPerderToken()
      if (sessaoVencida()) return aoVencer()
      const restante = limiteInatividade() - (Date.now() - ultimaAtividade())
      avisando.current = restante <= ANTECEDENCIA_AVISO
      setSegundos(avisando.current ? Math.ceil(restante / 1000) : null)
    }

    /** Qualquer uso reinicia a contagem, exceto com o aviso aberto, que pede resposta explícita. */
    const aoUsar = () => {
      // Depois de o computador dormir, o primeiro movimento não pode reviver a sessão.
      if (sessaoVencida()) return aoVencer()
      if (avisando.current || Date.now() - registradoEm < 1000) return
      registradoEm = Date.now()
      registrarAtividade()
      renovar()
    }

    conferir()
    const relogio = setInterval(conferir, 1000)
    EVENTOS.forEach((e) => window.addEventListener(e, aoUsar, { passive: true }))
    return () => {
      clearInterval(relogio)
      EVENTOS.forEach((e) => window.removeEventListener(e, aoUsar))
      avisando.current = false
      setSegundos(null)
    }
  }, [ativo, aoVencer, aoPerderToken, renovar])

  return { segundosRestantes, continuar }
}
