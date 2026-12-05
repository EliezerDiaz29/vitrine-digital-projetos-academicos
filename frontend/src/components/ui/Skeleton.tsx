/** Marcadores de carregamento. */
// Bloco com brilho animado.
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`esqueleto ${className}`} aria-hidden />
}

/** Placeholder no formato do card de trabalho, exibido durante o carregamento. */
export function CardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden>
      <Skeleton className="aspect-[3/2] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  )
}
