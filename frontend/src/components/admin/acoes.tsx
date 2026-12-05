/** Atalhos para criar as ações de editar e excluir. */
import { Pencil, Trash2 } from 'lucide-react'
import type { Acao } from './RowActions'

/** Ações padrão reutilizáveis nas tabelas do painel. */
export const acaoEditar = (aoClicar: () => void, rotulo = 'Editar'): Acao => ({ rotulo, icone: <Pencil className="size-4" />, aoClicar })
export const acaoExcluir = (aoClicar: () => void, rotulo = 'Excluir'): Acao => ({ rotulo, icone: <Trash2 className="size-4" />, aoClicar, perigo: true })
