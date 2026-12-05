import { useState } from 'react'
import { Layers, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { CrudPage } from '@/components/admin/CrudPage'
import { AreaIcon, Badge, Button, ICONES_AREA, Input, Modal } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { validar } from '@/hooks/useForm'
import { adminService } from '@/services/adminService'
import { mensagemDeErro } from '@/services/api'
import type { Area } from '@/types'

/** Áreas do conhecimento e subáreas (RF36). */
// A chave "versao" recarrega a tabela quando as subáreas mudam.
export default function Areas() {
  const { temPapel } = useAuth()
  const [subareasDe, setSubareasDe] = useState<Area | null>(null)
  const [versao, setVersao] = useState(0)

  return (
    <CrudPage<Area>
      key={versao}
      titulo="Áreas do conhecimento"
      singular="Área"
      plural="Áreas"
      feminino
      recurso={adminService.areas}
      podeEscrever={temPapel('admin')}
      rotuloItem={(a) => a.nome}
      mensagemExclusao={(a) => `"${a.nome}" e suas subáreas serão excluídas. Áreas com trabalhos vinculados não podem ser excluídas.`}
      // Formulário de cadastro e suas validações.
      valoresIniciais={{ nome: '', descricao: '', cor: '#004a8d', icone: 'BookOpen' }}
      paraFormulario={(a) => ({ nome: a.nome, descricao: a.descricao ?? '', cor: a.cor, icone: a.icone })}
      regras={{ nome: [validar.obrigatorio(), validar.minimo(2)], cor: [(v) => (/^#[0-9a-fA-F]{6}$/.test(String(v)) ? undefined : 'Use o formato #RRGGBB.')] }}
      // Campos exibidos no modal.
      campos={[
        { nome: 'nome', rotulo: 'Nome', obrigatorio: true, largo: true },
        { nome: 'cor', rotulo: 'Cor', tipo: 'color' },
        { nome: 'icone', rotulo: 'Ícone', tipo: 'select', obrigatorio: true, opcoes: Object.keys(ICONES_AREA).map((i) => ({ valor: i, rotulo: i })) },
        { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea' },
      ]}
      acoesExtras={(a) => (temPapel('admin') ? [{ rotulo: 'Gerenciar subáreas', icone: <Layers className="size-4" />, aoClicar: () => setSubareasDe(a) }] : [])}
      // Colunas da tabela.
      colunas={[
        {
          chave: 'nome',
          titulo: 'Área',
          render: (a) => (
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-md text-white" style={{ backgroundColor: a.cor }}>
                <AreaIcon nome={a.icone} className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{a.nome}</p>
                <p className="line-clamp-1 text-xs text-suave">{a.descricao}</p>
              </div>
            </div>
          ),
        },
        {
          chave: 'subareas',
          titulo: 'Subáreas',
          ocultarNoCelular: true,
          render: (a) => (
            <div className="flex max-w-md flex-wrap gap-1">
              {a.subareas?.length ? a.subareas.map((s) => <Badge key={s.id} tom="cinza">{s.nome}</Badge>) : <span className="text-xs text-suave">-</span>}
            </div>
          ),
        },
        { chave: 'total', titulo: 'Trabalhos', render: (a) => <span className="font-semibold tabular-nums">{a.total_trabalhos ?? 0}</span> },
      ]}
    >
      <SubareasModal area={subareasDe} aoFechar={() => setSubareasDe(null)} aoMudar={() => setVersao((v) => v + 1)} />
    </CrudPage>
  )
}

/** Gerenciamento rápido das subáreas de uma área. */
function SubareasModal({ area, aoFechar, aoMudar }: { area: Area | null; aoFechar: () => void; aoMudar: () => void }) {
  // Nome digitado e lista local de subáreas.
  const [nome, setNome] = useState('')
  const [subareas, setSubareas] = useState(area?.subareas ?? [])
  const [areaAtual, setAreaAtual] = useState(area)
  const [salvando, setSalvando] = useState(false)
  // Reinicia a lista quando outra área é aberta.
  if (area !== areaAtual) {
    setAreaAtual(area)
    setSubareas(area?.subareas ?? [])
  }

  // Cria uma subárea.
  const adicionar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!area || nome.trim().length < 2) return
    setSalvando(true)
    try {
      const nova = await adminService.subareas.criar({ nome: nome.trim(), area_id: area.id })
      setSubareas((s) => [...s, nova])
      setNome('')
      aoMudar()
      toast.success('Subárea adicionada.')
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    } finally {
      setSalvando(false)
    }
  }

  // Exclui uma subárea.
  const remover = async (id: number) => {
    try {
      await adminService.subareas.remover(id)
      setSubareas((s) => s.filter((x) => x.id !== id))
      aoMudar()
      toast.success('Subárea removida.')
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    }
  }

  return (
    <Modal aberto={!!area} aoFechar={aoFechar} titulo={`Subáreas de ${area?.nome ?? ''}`} descricao="Trabalhos de uma subárea excluída ficam sem subárea.">
      <form onSubmit={adicionar} className="mb-4 flex gap-2">
        <div className="flex-1">
          <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome da nova subárea" aria-label="Nome da nova subárea" />
        </div>
        <Button type="submit" carregando={salvando} icone={<Plus className="size-4" />} disabled={nome.trim().length < 2}>
          Adicionar
        </Button>
      </form>
      <ul className="divide-y divide-borda rounded-md border border-borda">
        {subareas.length === 0 && <li className="p-4 text-center text-sm text-suave">Nenhuma subárea cadastrada.</li>}
        {subareas.map((s) => (
          <li key={s.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
            {s.nome}
            <button type="button" onClick={() => remover(s.id)} className="rounded-lg p-1.5 text-suave transition hover:bg-red-50 hover:text-red-600" aria-label={`Remover ${s.nome}`}>
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
