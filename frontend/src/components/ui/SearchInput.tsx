/** Campo de pesquisa. */
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { Search, X } from 'lucide-react'

// Valor controlado e tamanho.
interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'size'> {
  valor: string
  aoMudar: (valor: string) => void
  tamanho?: 'md' | 'lg'
  /** Conteúdo exibido à direita enquanto o campo está vazio (ex.: o atalho). */
  dica?: ReactNode
}

/** Campo de busca com ícone e botão de limpar. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { valor, aoMudar, tamanho = 'md', dica, className = '', placeholder = 'Pesquisar…', ...props },
  ref,
) {
  const alto = tamanho === 'lg' ? 'h-14 pl-12 text-base' : 'h-11 pl-10 text-sm'
  return (
    <div className={`relative ${className}`}>
      <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-suave ${tamanho === 'lg' ? 'left-4 size-5' : 'left-3.5 size-4'}`} aria-hidden />
      <input
        ref={ref}
        type="search"
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-full border border-borda bg-superficie ${dica ? 'pr-20' : 'pr-11'} text-texto transition placeholder:text-suave/80 focus:border-primaria focus:ring-2 focus:ring-primaria/20 focus:outline-none [&::-webkit-search-cancel-button]:hidden ${alto}`}
        {...props}
      />
      {!valor && dica && <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 text-suave">{dica}</span>}
      {/* Botão para apagar o texto. */}
      {valor && (
        <button
          type="button"
          onClick={() => aoMudar('')}
          className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-suave transition hover:bg-superficie-2 hover:text-texto"
          aria-label="Limpar pesquisa"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
})
