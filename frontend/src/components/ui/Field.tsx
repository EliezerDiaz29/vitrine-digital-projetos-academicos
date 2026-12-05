import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface BaseProps {
  label?: string
  erro?: string
  ajuda?: ReactNode
  obrigatorio?: boolean
}

function Envelope({ id, label, erro, ajuda, obrigatorio, children }: BaseProps & { id: string; children: ReactNode }) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="rotulo">
          {label}
          {obrigatorio && <span className="ml-0.5 text-laranja-600" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {erro ? (
        <p id={`${id}-erro`} role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          {erro}
        </p>
      ) : (
        ajuda && <p className="mt-1.5 text-xs text-suave">{ajuda}</p>
      )}
    </div>
  )
}

type InputProps = BaseProps & InputHTMLAttributes<HTMLInputElement>

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, erro, ajuda, obrigatorio, id, className = '', ...props },
  ref,
) {
  const autoId = useId()
  const campoId = id ?? autoId
  return (
    <Envelope id={campoId} label={label} erro={erro} ajuda={ajuda} obrigatorio={obrigatorio}>
      <input
        ref={ref}
        id={campoId}
        aria-invalid={!!erro}
        aria-describedby={erro ? `${campoId}-erro` : undefined}
        required={obrigatorio}
        className={`campo ${erro ? 'campo-erro' : ''} ${className}`}
        {...props}
      />
    </Envelope>
  )
})

type TextareaProps = BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, erro, ajuda, obrigatorio, id, className = '', ...props },
  ref,
) {
  const autoId = useId()
  const campoId = id ?? autoId
  return (
    <Envelope id={campoId} label={label} erro={erro} ajuda={ajuda} obrigatorio={obrigatorio}>
      <textarea
        ref={ref}
        id={campoId}
        aria-invalid={!!erro}
        aria-describedby={erro ? `${campoId}-erro` : undefined}
        required={obrigatorio}
        className={`campo min-h-28 resize-y ${erro ? 'campo-erro' : ''} ${className}`}
        {...props}
      />
    </Envelope>
  )
})

type SelectProps = BaseProps & SelectHTMLAttributes<HTMLSelectElement>

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, erro, ajuda, obrigatorio, id, className = '', children, ...props },
  ref,
) {
  const autoId = useId()
  const campoId = id ?? autoId
  return (
    <Envelope id={campoId} label={label} erro={erro} ajuda={ajuda} obrigatorio={obrigatorio}>
      <select
        ref={ref}
        id={campoId}
        aria-invalid={!!erro}
        aria-describedby={erro ? `${campoId}-erro` : undefined}
        required={obrigatorio}
        className={`campo cursor-pointer ${erro ? 'campo-erro' : ''} ${className}`}
        {...props}
      >
        {children}
      </select>
    </Envelope>
  )
})
