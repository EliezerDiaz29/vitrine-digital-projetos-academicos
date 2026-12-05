import { Eye } from 'lucide-react'
import { CrudPage } from '@/components/admin/CrudPage'
import { validar } from '@/hooks/useForm'
import { adminService } from '@/services/adminService'
import type { PalavraChave } from '@/types'

/** Palavras-chave usadas na pesquisa (RF15, RF26). */
export default function PalavrasChave() {
  return (
    <CrudPage<PalavraChave>
      titulo="Palavras-chave"
      descricao="também podem ser criadas diretamente no formulário do trabalho"
      singular="Palavra-chave"
      plural="Palavras-chave"
      feminino
      recurso={adminService.palavrasChave}
      rotuloItem={(p) => p.termo}
      // Um único campo: o termo.
      valoresIniciais={{ termo: '' }}
      paraFormulario={(p) => ({ termo: p.termo })}
      regras={{ termo: [validar.obrigatorio(), validar.minimo(2), validar.maximo(80)] }}
      campos={[{ nome: 'termo', rotulo: 'Termo', obrigatorio: true, largo: true, ajuda: 'Será salvo em letras minúsculas.' }]}
      acoesExtras={(p) => [{ rotulo: 'Ver trabalhos', icone: <Eye className="size-4" />, para: `/vitrine?palavra=${encodeURIComponent(p.termo)}`, externo: true }]}
      // Colunas da tabela.
      colunas={[
        { chave: 'termo', titulo: 'Termo', render: (p) => <span className="font-semibold text-laranja-700 dark:text-laranja-300">#{p.termo}</span> },
        { chave: 'total', titulo: 'Trabalhos', render: (p) => <span className="font-semibold tabular-nums">{p.total_trabalhos ?? 0}</span> },
      ]}
    />
  )
}
