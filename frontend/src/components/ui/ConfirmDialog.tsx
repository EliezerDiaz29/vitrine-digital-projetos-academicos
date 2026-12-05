/** Janela de confirmação para ações sensíveis. */
import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'

// Textos e respostas da confirmação.
interface ConfirmDialogProps {
  aberto: boolean
  titulo: string
  mensagem: string
  textoConfirmar?: string
  carregando?: boolean
  perigo?: boolean
  aoConfirmar: () => void
  aoCancelar: () => void
}

// O foco começa em "Cancelar" para evitar confirmações acidentais.
export function ConfirmDialog({
  aberto,
  titulo,
  mensagem,
  textoConfirmar = 'Confirmar',
  carregando,
  perigo = true,
  aoConfirmar,
  aoCancelar,
}: ConfirmDialogProps) {
  return (
    <Modal
      aberto={aberto}
      aoFechar={aoCancelar}
      titulo={titulo}
      largura="sm"
      rodape={
        <>
          <Button variante="contorno" onClick={aoCancelar} data-autofocus>
            Cancelar
          </Button>
          <Button variante={perigo ? 'perigo' : 'primaria'} onClick={aoConfirmar} carregando={carregando}>
            {textoConfirmar}
          </Button>
        </>
      }
    >
      <div className="flex gap-4">
        <span className={`grid size-11 shrink-0 place-items-center rounded-full ${perigo ? 'bg-red-100 text-red-600 dark:bg-red-500/15' : 'bg-senac-100 text-senac-700'}`}>
          <AlertTriangle className="size-5" />
        </span>
        <p className="text-sm leading-relaxed text-suave">{mensagem}</p>
      </div>
    </Modal>
  )
}
