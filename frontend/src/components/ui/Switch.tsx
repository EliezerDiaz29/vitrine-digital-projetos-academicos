/** Controle de ligar e desligar. */
import { useId } from 'react'
import { motion } from 'framer-motion'

/** Interruptor liga/desliga acessível (role="switch"). */
export function Switch({ ativo, aoMudar, rotulo, descricao }: { ativo: boolean; aoMudar: (v: boolean) => void; rotulo: string; descricao?: string }) {
  // Liga o rótulo ao botão.
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <label htmlFor={id} className="cursor-pointer text-sm font-semibold">
          {rotulo}
        </label>
        {descricao && <p className="text-xs text-suave">{descricao}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={ativo}
        onClick={() => aoMudar(!ativo)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${ativo ? 'bg-laranja-500' : 'bg-borda'}`}
      >
        <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={`absolute top-1 size-5 rounded-full bg-white shadow ${ativo ? 'right-1' : 'left-1'}`} />
      </button>
    </div>
  )
}
