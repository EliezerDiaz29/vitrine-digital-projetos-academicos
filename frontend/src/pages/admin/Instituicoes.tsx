import { CrudPage } from '@/components/admin/CrudPage'
import { useAuth } from '@/contexts/AuthContext'
import { validar } from '@/hooks/useForm'
import { adminService } from '@/services/adminService'
import type { Instituicao } from '@/types'

// Siglas dos estados.
const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ')

/** Instituições de ensino (RF37). */
export default function Instituicoes() {
  const { temPapel } = useAuth()
  return (
    <CrudPage<Instituicao>
      titulo="Instituições"
      singular="Instituição"
      plural="Instituições"
      feminino
      recurso={adminService.instituicoes}
      podeEscrever={temPapel('admin')}
      rotuloItem={(i) => i.nome}
      mensagemExclusao={(i) => `"${i.nome}" será excluída. Instituições com cursos ou trabalhos vinculados não podem ser excluídas.`}
      // Formulário e validações.
      valoresIniciais={{ nome: '', sigla: '', cidade: '', estado: 'SC', site: '' }}
      regras={{ nome: [validar.obrigatorio(), validar.minimo(2)], site: [validar.url()] }}
      // Campos do modal.
      campos={[
        { nome: 'nome', rotulo: 'Nome', obrigatorio: true, largo: true },
        { nome: 'sigla', rotulo: 'Sigla' },
        { nome: 'site', rotulo: 'Site', tipo: 'url', placeholder: 'https://' },
        { nome: 'cidade', rotulo: 'Cidade' },
        { nome: 'estado', rotulo: 'UF', tipo: 'select', opcoes: UFS.map((u) => ({ valor: u, rotulo: u })) },
      ]}
      // Colunas da tabela.
      colunas={[
        {
          chave: 'nome',
          titulo: 'Instituição',
          render: (i) => (
            <div>
              <p className="font-semibold">{i.nome}</p>
              <p className="text-xs text-suave">{i.sigla}</p>
            </div>
          ),
        },
        { chave: 'local', titulo: 'Localização', ocultarNoCelular: true, render: (i) => <span className="text-suave">{[i.cidade, i.estado].filter(Boolean).join(' - ') || '-'}</span> },
        { chave: 'cursos', titulo: 'Cursos', ocultarNoCelular: true, render: (i) => <span className="tabular-nums">{i.total_cursos ?? 0}</span> },
        { chave: 'trabalhos', titulo: 'Trabalhos', render: (i) => <span className="font-semibold tabular-nums">{i.total_trabalhos ?? 0}</span> },
      ]}
    />
  )
}
