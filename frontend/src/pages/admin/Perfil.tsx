import { useState } from 'react'
import { KeyRound, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { FormSection } from '@/components/admin/FormSection'
import { Avatar, Badge, Button, Input } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm, validar } from '@/hooks/useForm'
import { authService } from '@/services/authService'
import { errosDeCampo, mensagemDeErro } from '@/services/api'
import { formatarData } from '@/utils/formatters'

/** Dados do usuário logado e alteração da própria senha. */
export default function Perfil() {
  useDocumentTitle('Meu perfil')
  const { usuario } = useAuth()
  const [salvando, setSalvando] = useState(false)
  // Regras da troca de senha, incluindo a confirmação.
  const form = useForm(
    { senhaAtual: '', novaSenha: '', confirmacao: '' },
    {
      senhaAtual: [validar.obrigatorio('Informe a senha atual.')],
      novaSenha: [validar.obrigatorio('Informe a nova senha.'), validar.senhaForte()],
      confirmacao: [validar.obrigatorio('Confirme a nova senha.'), (v, todos) => (v !== todos.novaSenha ? 'As senhas não conferem.' : undefined)],
    },
  )

  // Envia a nova senha e mostra os erros por campo.
  const alterar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.validarTudo()) return
    setSalvando(true)
    try {
      await authService.alterarSenha(form.valores.senhaAtual, form.valores.novaSenha)
      toast.success('Senha alterada com sucesso!')
      form.redefinir()
    } catch (erro) {
      form.setErros(errosDeCampo(erro))
      toast.error(mensagemDeErro(erro))
    } finally {
      setSalvando(false)
    }
  }

  if (!usuario) return null

  return (
    <>
      <AdminPageHeader titulo="Meu perfil" descricao="Seus dados de acesso à área administrativa." />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr] [&>*]:min-w-0">
        {/* Cartão com os dados da conta. */}
        <section className="card flex flex-col items-center p-8 text-center">
          <Avatar nome={usuario.nome} tamanho="lg" />
          <h2 className="mt-4 text-xl font-bold">{usuario.nome}</h2>
          <p className="text-sm text-suave">{usuario.email}</p>
          <Badge tom={usuario.papel === 'admin' ? 'azul' : 'laranja'} className="mt-3">
            <ShieldCheck className="size-3.5" /> {usuario.papel === 'admin' ? 'Administrador' : 'Editor'}
          </Badge>
          {usuario.ultimo_acesso && <p className="mt-4 text-xs text-suave">Último acesso: {formatarData(usuario.ultimo_acesso, { dateStyle: 'long', timeStyle: 'short' })}</p>}
        </section>

        {/* Formulário de senha. */}
        <FormSection titulo="Alterar senha" descricao="Use ao menos 8 caracteres, com letras e números." icone={<KeyRound className="size-5" />}>
          <form onSubmit={alterar} noValidate className="max-w-md space-y-4">
            <Input label="Senha atual" type="password" autoComplete="current-password" obrigatorio {...form.campo('senhaAtual')} />
            <Input label="Nova senha" type="password" autoComplete="new-password" obrigatorio {...form.campo('novaSenha')} />
            <Input label="Confirmar nova senha" type="password" autoComplete="new-password" obrigatorio {...form.campo('confirmacao')} />
            <Button type="submit" carregando={salvando}>
              Alterar senha
            </Button>
          </form>
        </FormSection>
      </div>
    </>
  )
}
