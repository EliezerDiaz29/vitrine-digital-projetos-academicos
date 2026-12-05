/** Campo de formulário da tela de login: ícone à esquerda e ação opcional à direita. */
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react'

interface CampoLoginProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  icone: ReactNode
  erro?: string
  acao?: ReactNode
}

// O rótulo fica dentro da moldura e o erro logo abaixo.
export const CampoLogin = forwardRef<HTMLInputElement, CampoLoginProps>(function CampoLogin(
  { label, icone, erro, acao, id, ...props },
  ref,
) {
  const autoId = useId()
  const campoId = id ?? autoId

  return (
    <div>
      <div
        className={`flex items-center gap-3 rounded-lg border bg-superficie-2/70 px-4 transition focus-within:bg-superficie focus-within:ring-4 ${
          erro ? 'border-red-600 focus-within:ring-red-600/15' : 'border-transparent focus-within:border-primaria focus-within:ring-primaria/15'
        }`}
      >
        <span className="shrink-0 text-suave" aria-hidden>
          {icone}
        </span>
        {/* Rótulo sempre visível, empilhado sobre o campo */}
        <span className="min-w-0 flex-1 py-2.5">
          <label htmlFor={campoId} className="block text-xs font-medium text-suave">
            {label}
          </label>
          <input
            ref={ref}
            id={campoId}
            aria-invalid={!!erro}
            aria-describedby={erro ? `${campoId}-erro` : undefined}
            className="w-full bg-transparent text-base text-texto outline-none focus-visible:outline-none"
            {...props}
          />
        </span>
        {acao}
      </div>
      {erro && (
        <p id={`${campoId}-erro`} role="alert" className="mt-1.5 px-4 text-xs font-medium text-red-600 dark:text-red-400">
          {erro}
        </p>
      )}
    </div>
  )
})
