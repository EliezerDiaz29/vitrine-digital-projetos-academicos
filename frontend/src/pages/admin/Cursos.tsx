import { useState } from 'react'
import { CrudPage } from '@/components/admin/CrudPage'
import { Badge } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { validar } from '@/hooks/useForm'
import { adminService } from '@/services/adminService'
import type { Curso } from '@/types'

// Níveis de ensino.
const NIVEIS = [
  { valor: 'tecnico', rotulo: 'Técnico' },
  { valor: 'graduacao', rotulo: 'Graduação' },
  { valor: 'pos_graduacao', rotulo: 'Pós-graduação' },
  { valor: 'livre', rotulo: 'Curso livre' },
]

/** Cursos vinculados às instituições (RN01). */
export default function Cursos() {
  const { temPapel } = useAuth()
  // Filtro por instituição e opções disponíveis.
  const [instituicao, setInstituicao] = useState('')
  const { dados } = useAsync(() => adminService.instituicoes.listar({ limit: 500 }), [])
  const instituicoes = dados?.data ?? []

  return (
    <CrudPage<Curso>
      titulo="Cursos"
      singular="Curso"
      plural="Cursos"
      recurso={adminService.cursos}
      podeEscrever={temPapel('admin')}
      parametros={{ instituicao_id: instituicao || undefined }}
      rotuloItem={(c) => c.nome}
      valoresIniciais={{ nome: '', nivel: 'graduacao', instituicao_id: '' }}
      paraFormulario={(c) => ({ nome: c.nome, nivel: c.nivel ?? 'graduacao', instituicao_id: String(c.instituicao_id) })}
      paraPayload={(v) => ({ ...v, instituicao_id: Number(v.instituicao_id) })}
      regras={{ nome: [validar.obrigatorio(), validar.minimo(2)], instituicao_id: [validar.obrigatorio('Selecione a instituição.')] }}
      // Campos do modal.
      campos={[
        { nome: 'nome', rotulo: 'Nome do curso', obrigatorio: true, largo: true },
        { nome: 'instituicao_id', rotulo: 'Instituição', tipo: 'select', obrigatorio: true, opcoes: instituicoes.map((i) => ({ valor: i.id, rotulo: i.nome })) },
        { nome: 'nivel', rotulo: 'Nível', tipo: 'select', obrigatorio: true, opcoes: NIVEIS },
      ]}
      // Seletor exibido ao lado da pesquisa.
      filtrosExtras={
        <select value={instituicao} onChange={(e) => setInstituicao(e.target.value)} className="campo h-11 md:w-72" aria-label="Filtrar por instituição">
          <option value="">Todas as instituições</option>
          {instituicoes.map((i) => (
            <option key={i.id} value={i.id}>
              {i.nome}
            </option>
          ))}
        </select>
      }
      // Colunas da tabela.
      colunas={[
        { chave: 'nome', titulo: 'Curso', render: (c) => <span className="font-semibold">{c.nome}</span> },
        { chave: 'inst', titulo: 'Instituição', ocultarNoCelular: true, render: (c) => <span className="text-suave">{c.instituicao?.nome}</span> },
        { chave: 'nivel', titulo: 'Nível', ocultarNoCelular: true, render: (c) => <Badge tom="cinza">{NIVEIS.find((n) => n.valor === c.nivel)?.rotulo}</Badge> },
        { chave: 'total', titulo: 'Trabalhos', render: (c) => <span className="font-semibold tabular-nums">{c.total_trabalhos ?? 0}</span> },
      ]}
    />
  )
}
