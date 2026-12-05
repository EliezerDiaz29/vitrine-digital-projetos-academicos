/** Janela que avisa que a sessão está prestes a terminar por falta de uso. */
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

interface AvisoInatividadeProps {
  /** Segundos até o encerramento; nulo esconde o aviso. */
  segundos: number | null
  aoContinuar: () => void
  aoSair: () => void
}

export function AvisoInatividade({ segundos, aoContinuar, aoSair }: AvisoInatividadeProps) {
  return (
    <Modal
      aberto={segundos !== null}
      aoFechar={aoContinuar}
      titulo="Sua sessão vai terminar"
      largura="sm"
      rodape={
        <>
          <Button variante="contorno" onClick={aoSair}>
            Sair agora
          </Button>
          {/* Recebe o foco: basta apertar Enter para continuar */}
          <Button onClick={aoContinuar} data-autofocus>
            Continuar conectado
          </Button>
        </>
      }
    >
      <p className="text-sm text-suave">
        Não houve atividade há algum tempo. Por segurança, a sessão será encerrada em <strong className="text-texto tabular-nums">{segundos ?? 0} segundos</strong>.
      </p>
    </Modal>
  )
}
