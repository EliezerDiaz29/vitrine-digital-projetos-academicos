import { CrudPage } from '@/components/admin/CrudPage'
import { Avatar, Badge } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { validar } from '@/hooks/useForm'
import { adminService } from '@/services/adminService'
import type { Usuario } from '@/types'
import { formatarData } from '@/utils/formatters'

/** Gerenciamento de usuários - somente administradores. */
export default function Usuarios() {
  // Usado para marcar a própria conta na lista.
  const { usuario: eu } = useAuth()
  return (
    <CrudPage<Usuario>
      titulo="Usuários"
      descricao="administradores e editores da plataforma"
      singular="Usuário"
      plural="Usuários"
      recurso={adminService.usuarios}
      rotuloItem={(u) => u.nome}
      valoresIniciais={{ nome: '', email: '', papel: 'editor', senha: '', ativo: true }}
      paraFormulario={(u) => ({ nome: u.nome, email: u.email, papel: u.papel, senha: '', ativo: u.ativo })}
      // A senha só é enviada quando preenchida.
      paraPayload={(v) => ({ nome: v.nome, email: v.email, papel: v.papel, ativo: v.ativo, ...(v.senha ? { senha: v.senha } : {}) })}
      regras={{
        nome: [validar.obrigatorio(), validar.minimo(3)],
        email: [validar.obrigatorio(), validar.email()],
        papel: [validar.obrigatorio()],
        senha: [validar.senhaForte()],
      }}
      // Campos do modal.
      campos={[
        { nome: 'nome', rotulo: 'Nome', obrigatorio: true, largo: true },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email', obrigatorio: true },
        {
          nome: 'papel',
          rotulo: 'Perfil',
          tipo: 'select',
          obrigatorio: true,
          opcoes: [
            { valor: 'editor', rotulo: 'Editor' },
            { valor: 'admin', rotulo: 'Administrador' },
          ],
        },
        { nome: 'senha', rotulo: 'Senha', tipo: 'password', largo: true, ajuda: 'Mínimo de 8 caracteres com letras e números. Na edição, deixe em branco para manter a senha atual.' },
        { nome: 'ativo', rotulo: 'Usuário ativo', tipo: 'switch', descricao: 'Usuários inativos não conseguem acessar o painel.' },
      ]}
      // Colunas da tabela.
      colunas={[
        {
          chave: 'nome',
          titulo: 'Usuário',
          render: (u) => (
            <div className="flex items-center gap-3">
              <Avatar nome={u.nome} />
              <div>
                <p className="font-semibold">
                  {u.nome} {u.id === eu?.id && <span className="text-xs font-normal text-suave">(você)</span>}
                </p>
                <p className="text-xs text-suave">{u.email}</p>
              </div>
            </div>
          ),
        },
        { chave: 'papel', titulo: 'Perfil', render: (u) => <Badge tom={u.papel === 'admin' ? 'azul' : 'laranja'}>{u.papel === 'admin' ? 'Administrador' : 'Editor'}</Badge> },
        { chave: 'ativo', titulo: 'Status', ocultarNoCelular: true, render: (u) => <Badge tom={u.ativo ? 'verde' : 'vermelho'}>{u.ativo ? 'Ativo' : 'Inativo'}</Badge> },
        {
          chave: 'acesso',
          titulo: 'Último acesso',
          ocultarNoCelular: true,
          render: (u) => <span className="text-suave">{u.ultimo_acesso ? formatarData(u.ultimo_acesso, { dateStyle: 'short', timeStyle: 'short' }) : 'Nunca'}</span>,
        },
      ]}
    />
  )
}
