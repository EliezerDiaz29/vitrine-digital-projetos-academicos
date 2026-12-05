import { CrudPage } from '@/components/admin/CrudPage'
import { Avatar, Badge } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { validar } from '@/hooks/useForm'
import { adminService } from '@/services/adminService'
import type { Orientador } from '@/types'
import { formatarTitulacao } from '@/utils/formatters'

// Opções de titulação.
const TITULACOES = ['especialista', 'mestre', 'doutor', 'pos_doutor', 'outro'].map((t) => ({ valor: t, rotulo: formatarTitulacao(t) }))

/** Professores orientadores (RF38). */
export default function Orientadores() {
  // Instituições para o campo de seleção.
  const { dados } = useAsync(() => adminService.instituicoes.listar({ limit: 500 }), [])
  return (
    <CrudPage<Orientador>
      titulo="Orientadores"
      singular="Orientador"
      plural="Orientadores"
      recurso={adminService.orientadores}
      rotuloItem={(o) => o.nome}
      valoresIniciais={{ nome: '', email: '', titulacao: '', instituicao_id: '' }}
      paraFormulario={(o) => ({ nome: o.nome, email: o.email ?? '', titulacao: o.titulacao ?? '', instituicao_id: o.instituicao_id ? String(o.instituicao_id) : '' })}
      paraPayload={(v) => ({ nome: v.nome, email: v.email || null, titulacao: v.titulacao || null, instituicao_id: v.instituicao_id ? Number(v.instituicao_id) : null })}
      regras={{ nome: [validar.obrigatorio(), validar.minimo(2)], email: [validar.email()] }}
      // Campos do modal.
      campos={[
        { nome: 'nome', rotulo: 'Nome', obrigatorio: true, largo: true, placeholder: 'Ex.: Profa. Dra. Maria Souza' },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email' },
        { nome: 'titulacao', rotulo: 'Titulação', tipo: 'select', opcoes: TITULACOES },
        { nome: 'instituicao_id', rotulo: 'Instituição', tipo: 'select', largo: true, opcoes: (dados?.data ?? []).map((i) => ({ valor: i.id, rotulo: i.nome })) },
      ]}
      // Colunas da tabela.
      colunas={[
        {
          chave: 'nome',
          titulo: 'Orientador',
          render: (o) => (
            <div className="flex items-center gap-3">
              <Avatar nome={o.nome} />
              <div>
                <p className="font-semibold">{o.nome}</p>
                <p className="text-xs text-suave">{o.email}</p>
              </div>
            </div>
          ),
        },
        { chave: 'tit', titulo: 'Titulação', ocultarNoCelular: true, render: (o) => (o.titulacao ? <Badge tom="roxo">{formatarTitulacao(o.titulacao)}</Badge> : '-') },
        { chave: 'inst', titulo: 'Instituição', ocultarNoCelular: true, render: (o) => <span className="text-suave">{o.instituicao?.sigla ?? o.instituicao?.nome ?? '-'}</span> },
        { chave: 'total', titulo: 'Trabalhos', render: (o) => <span className="font-semibold tabular-nums">{o.total_trabalhos ?? 0}</span> },
      ]}
    />
  )
}
