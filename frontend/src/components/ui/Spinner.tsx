/** Indicador de carregamento. */
// Texto anunciado por leitores de tela.
export function Spinner({ texto = 'Carregando…' }: { texto?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-suave">
      <span className="relative size-10">
        <span className="absolute inset-0 rounded-full border-4 border-senac-200 dark:border-senac-900" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-laranja-500" />
      </span>
      <span className="text-sm">{texto}</span>
    </div>
  )
}
