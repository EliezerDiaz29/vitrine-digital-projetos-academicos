import { Eye, Sparkles } from 'lucide-react'
import { CrudPage } from '@/components/admin/CrudPage'
import { Badge } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { validar } from '@/hooks/useForm'
import { adminService } from '@/services/adminService'
import type { Edicao } from '@/types'
import { formatarData } from '@/utils/formatters'

// Ano sugerido para uma nova edição.
const ANO_ATUAL = String(new Date().getFullYear())

/** Gerenciamento das edições da mostra (RF42, RF43). */
export default function EdicoesAdmin() {
  const { temPapel } = useAuth()
  return (
    <CrudPage<Edicao>
      titulo="Edições"
      descricao="apenas uma edição fica ativa (exibida por padrão)"
      singular="Edição"
      plural="Edições"
      feminino
      recurso={adminService.edicoes}
      podeEscrever={temPapel('admin')}
      rotuloItem={(e) => e.nome}
      mensagemExclusao={(e) => `"${e.nome}" será excluída. Edições com trabalhos vinculados não podem ser excluídas.`}
      // Formulário e conversões.
      valoresIniciais={{ nome: '', ano: ANO_ATUAL, tema: '', descricao: '', data_inicio: '', data_fim: '', local: '', ativa: false }}
      paraFormulario={(e) => ({
        nome: e.nome,
        ano: String(e.ano),
        tema: e.tema ?? '',
        descricao: e.descricao ?? '',
        data_inicio: e.data_inicio ?? '',
        data_fim: e.data_fim ?? '',
        local: e.local ?? '',
        ativa: e.ativa,
      })}
      paraPayload={(v) => ({ ...Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === '' ? null : x])), ano: Number(v.ano) })}
      // O término não pode ser anterior ao início.
      regras={{
        nome: [validar.obrigatorio(), validar.minimo(2)],
        ano: [validar.obrigatorio()],
        data_fim: [(fim, v) => (fim && v.data_inicio && String(fim) < String(v.data_inicio) ? 'O término deve ser posterior ao início.' : undefined)],
      }}
      // Campos do modal.
      campos={[
        { nome: 'nome', rotulo: 'Nome', obrigatorio: true, placeholder: 'Ex.: 4ª Mostra de Projetos Acadêmicos' },
        { nome: 'ano', rotulo: 'Ano', tipo: 'number', obrigatorio: true },
        { nome: 'tema', rotulo: 'Tema', largo: true },
        { nome: 'data_inicio', rotulo: 'Início', tipo: 'date' },
        { nome: 'data_fim', rotulo: 'Término', tipo: 'date' },
        { nome: 'local', rotulo: 'Local', largo: true },
        { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea' },
        { nome: 'ativa', rotulo: 'Edição ativa', tipo: 'switch', descricao: 'Exibida na página inicial e destacada na vitrine.' },
      ]}
      // Atalho para ver a edição no site.
      acoesExtras={(e) => [{ rotulo: 'Ver na vitrine', icone: <Eye className="size-4" />, para: `/vitrine?edicao=${e.slug}`, externo: true }]}
      // Colunas da tabela.
      colunas={[
        {
          chave: 'nome',
          titulo: 'Edição',
          render: (e) => (
            <div className="flex items-center gap-3">
              <span className={`grid size-11 shrink-0 place-items-center rounded-md font-display text-sm font-extrabold text-white ${e.ativa ? 'bg-laranja-500' : 'bg-senac-700'}`}>{e.ano}</span>
              <div>
                <p className="flex items-center gap-2 font-semibold">
                  {e.nome}
                  {e.ativa && (
                    <Badge tom="laranja">
                      <Sparkles className="size-3" /> Ativa
                    </Badge>
                  )}
                </p>
                <p className="text-xs text-suave">{e.tema}</p>
              </div>
            </div>
          ),
        },
        {
          chave: 'periodo',
          titulo: 'Período',
          ocultarNoCelular: true,
          render: (e) => <span className="text-suave">{e.data_inicio ? `${formatarData(e.data_inicio, { dateStyle: 'short' })} - ${formatarData(e.data_fim, { dateStyle: 'short' })}` : '-'}</span>,
        },
        {
          chave: 'total',
          titulo: 'Trabalhos',
          render: (e) => (
            <span className="tabular-nums">
              <strong>{e.total_publicados ?? 0}</strong> <span className="text-suave">/ {e.total_trabalhos ?? 0}</span>
            </span>
          ),
        },
      ]}
    />
  )
}
