/** Lista curta de trabalhos encontrados enquanto a pessoa digita. */
import { Link } from 'react-router-dom'
import { useAsync } from '@/hooks/useAsync'
import { useDebounce } from '@/hooks/useDebounce'
import { publicService } from '@/services/publicService'

interface ResultadosAoVivoProps {
  termo: string
  aoEscolher?: () => void
}

/** Consulta a API com um pequeno atraso e mostra até cinco trabalhos. */
export function ResultadosAoVivo({ termo, aoEscolher }: ResultadosAoVivoProps) {
  const atrasado = useDebounce(termo.trim(), 300)
  const { dados, carregando, erro } = useAsync(() => publicService.trabalhos({ q: atrasado, limit: 5 }), [atrasado])

  // Estados de erro, carregamento e lista vazia.
  if (erro) return <p role="alert" className="px-3 py-4 text-sm text-suave">{erro}</p>
  if (carregando && !dados) return <p className="px-3 py-4 text-sm text-suave">Buscando…</p>
  if (!dados?.data.length) return <p className="px-3 py-4 text-sm text-suave">Nada encontrado para "{atrasado}". Tente outro termo.</p>

  return (
    <ul aria-label="Resultados da busca">
      {dados.data.map((t) => (
        <li key={t.id}>
          <Link to={`/trabalhos/${t.slug}`} onClick={aoEscolher} className="flex items-center gap-3 rounded-md px-3 py-2.5 transition hover:bg-superficie-2">
            {/* Marcador com a cor da área do conhecimento */}
            <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: t.area.cor }} aria-hidden />
            <span className="min-w-0">
              <span className="block truncate font-semibold text-texto">{t.titulo}</span>
              <span className="block truncate text-sm text-suave">{t.autores.map((a) => a.nome).join(', ')}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
