import { CrudPage } from '@/components/admin/CrudPage'
import { Avatar } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { validar } from '@/hooks/useForm'
import { adminService } from '@/services/adminService'
import type { Autor } from '@/types'

/** Autores (estudantes) - editores também podem cadastrar (RF38). */
export default function Autores() {
  // Cursos disponíveis para o campo de seleção.
  const { dados } = useAsync(() => adminService.cursos.listar({ limit: 500 }), [])
  return (
    <CrudPage<Autor>
      titulo="Autores"
      singular="Autor"
      plural="Autores"
      recurso={adminService.autores}
      rotuloItem={(a) => a.nome}
      mensagemExclusao={(a) => `"${a.nome}" será excluído e removido dos trabalhos em que aparece.`}
      // Conversão entre o registro e o formulário.
      valoresIniciais={{ nome: '', email: '', curso_id: '' }}
      paraFormulario={(a) => ({ nome: a.nome, email: a.email ?? '', curso_id: a.curso_id ? String(a.curso_id) : '' })}
      paraPayload={(v) => ({ nome: v.nome, email: v.email || null, curso_id: v.curso_id ? Number(v.curso_id) : null })}
      regras={{ nome: [validar.obrigatorio(), validar.minimo(2)], email: [validar.email()] }}
      // Campos do modal.
      campos={[
        { nome: 'nome', rotulo: 'Nome completo', obrigatorio: true, largo: true },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email' },
        { nome: 'curso_id', rotulo: 'Curso', tipo: 'select', opcoes: (dados?.data ?? []).map((c) => ({ valor: c.id, rotulo: c.nome })) },
      ]}
      // Colunas da tabela.
      colunas={[
        {
          chave: 'nome',
          titulo: 'Autor',
          render: (a) => (
            <div className="flex items-center gap-3">
              <Avatar nome={a.nome} />
              <div>
                <p className="font-semibold">{a.nome}</p>
                <p className="text-xs text-suave">{a.email}</p>
              </div>
            </div>
          ),
        },
        { chave: 'curso', titulo: 'Curso', ocultarNoCelular: true, render: (a) => <span className="text-suave">{a.curso?.nome ?? '-'}</span> },
        { chave: 'total', titulo: 'Trabalhos', render: (a) => <span className="font-semibold tabular-nums">{a.total_trabalhos ?? 0}</span> },
      ]}
    />
  )
}
