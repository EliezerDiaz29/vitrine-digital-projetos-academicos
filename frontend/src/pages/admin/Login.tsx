/** Tela de entrada da área restrita: vídeo de alunos ao lado do formulário, sobre um fundo nas cores Senac. */
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { LogoMarca } from '@/components/layout/LogoMarca'
import { Button, ThemeToggle } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm, validar } from '@/hooks/useForm'
import { mensagemDeErro } from '@/services/api'
import { config } from '@/config'
import { CampoLogin } from '@/components/auth/CampoLogin'
import { VideoAlunos } from '@/components/auth/VideoAlunos'

// Autenticação por e-mail e senha.
export default function Login() {
  useDocumentTitle('Área restrita')
  const { login, autenticado } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // Volta para a página que exigiu o login ou, por padrão, para o painel.
  const destino = (location.state as { de?: string } | null)?.de ?? '/admin'
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erroGeral, setErroGeral] = useState('')

  // Validação dos dois campos antes de chamar a API.
  const form = useForm(
    { email: '', senha: '' },
    { email: [validar.obrigatorio('Informe o e-mail.'), validar.email()], senha: [validar.obrigatorio('Informe a senha.')] },
  )

  if (autenticado) return <Navigate to={destino} replace />

  /** Autentica e redireciona; falhas aparecem acima do formulário (RF31). */
  const entrar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErroGeral('')
    if (!form.validarTudo()) return
    setEnviando(true)
    try {
      const usuario = await login(form.valores.email.trim(), form.valores.senha)
      toast.success(`Bem-vindo(a), ${usuario.nome.split(' ')[0]}!`)
      navigate(destino, { replace: true })
    } catch (erro) {
      setErroGeral(mensagemDeErro(erro, 'Não foi possível entrar.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="aurora flex min-h-dvh flex-col px-4 py-4">
      {/* Atalho de volta ao site e troca de tema */}
      <div className="flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 py-2 pr-4 pl-2.5 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20">
          <ChevronLeft className="size-4" aria-hidden />
          Voltar ao site
        </Link>
        <ThemeToggle className="!rounded-full" />
      </div>

      <motion.main
        className="vidro-flutuante m-auto grid w-full max-w-md overflow-hidden rounded-xl !bg-superficie/95 lg:max-w-5xl lg:grid-cols-[1.15fr_1fr]"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* No celular o vídeo vira uma faixa no topo; em telas largas ocupa a coluna da esquerda. */}
        <VideoAlunos className="h-44 lg:h-auto lg:min-h-[38rem]" />

        {/* Coluna do formulário */}
        <div className="self-center px-6 py-8 sm:px-10 lg:py-10">
          <div className="flex flex-col items-center text-center">
            <LogoMarca altura={80} />
            <h1 className="mt-5 text-3xl">Entrar</h1>
            <p className="mt-2 text-sm text-suave">Área restrita da {config.appName}</p>
          </div>

          <form onSubmit={entrar} noValidate className="mt-8 space-y-4">
            {erroGeral && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }}
                className="rounded-md bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300"
              >
                {erroGeral}
              </motion.p>
            )}
            <CampoLogin label="E-mail" icone={<Mail className="size-5" />} type="email" autoComplete="username" autoFocus {...form.campo('email')} />
            <CampoLogin
              label="Senha"
              icone={<LockKeyhole className="size-5" />}
              type={mostrarSenha ? 'text' : 'password'}
              autoComplete="current-password"
              acao={
                <button
                  type="button"
                  onClick={() => setMostrarSenha((v) => !v)}
                  className="rounded-full p-1.5 text-suave transition hover:bg-superficie hover:text-texto"
                  aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {mostrarSenha ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              }
              {...form.campo('senha')}
            />
            <Button type="submit" tamanho="lg" className="!mt-6 w-full" carregando={enviando}>
              Entrar
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-suave">Esqueceu a senha? Fale com a administração da mostra.</p>
        </div>
      </motion.main>
    </div>
  )
}
