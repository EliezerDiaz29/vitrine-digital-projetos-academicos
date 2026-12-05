/** Etiqueta "Ctrl+tecla" exibida ao lado do botão que o atalho aciona. */

interface AtalhoProps {
  tecla: string
  className?: string
}

/**
 * Fica fora do nome acessível do botão (o atalho é informado por aria-keyshortcuts)
 * e some em telas de toque, que não têm tecla Ctrl.
 */
export function Atalho({ tecla, className = '' }: AtalhoProps) {
  return (
    <kbd
      aria-hidden
      className={`inline-flex shrink-0 items-center rounded-sm border border-current/25 px-1.5 py-0.5 font-sans text-[10px] leading-none font-semibold whitespace-nowrap opacity-75 pointer-coarse:hidden ${className}`}
    >
      Ctrl+{tecla.toUpperCase()}
    </kbd>
  )
}
