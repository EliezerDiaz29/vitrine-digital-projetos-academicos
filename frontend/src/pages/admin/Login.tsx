import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Logo } from '@/components/layout/Logo'
import { Scene3D } from '@/components/three/Scene3D'
import { Button, Input, ThemeToggle } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm, validar } from '@/hooks/useForm'
import { mensagemDeErro } from '@/services/api'

export default function Login() {
  useDocumentTitle('Área restrita')
  const { login, autenticado } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = (location.state as { de?: string } | null)?.de ?? '/admin'
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erroGeral, setErroGeral] = useState('')

  const form = useForm(
    { email: '', senha: '' },
    { email: [validar.obrigatorio('Informe o e-mail.'), validar.email()], senha: [validar.obrigatorio('Informe a senha.')] },
  )

  if (autenticado) return <Navigate to={destino} replace />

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
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-senac-700 via-senac-900 to-senac-950 lg:block">
        <Scene3D compacta className="absolute top-16 -right-16 size-[440px] opacity-70" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Logo claro />
          <div>
            <h2 className="text-4xl font-extrabold">Área administrativa</h2>
            <p className="mt-3 max-w-md text-senac-100">
              Gerencie trabalhos, áreas do conhecimento, edições, instituições e usuários da vitrine digital.
            </p>
          </div>
          <p className="flex items-center gap-2 text-sm text-senac-200">
            <ShieldCheck className="size-4" /> Acesso protegido por autenticação
          </p>
        </div>
      </div>

      <div className="relative flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-suave transition hover:text-primaria">
            <ArrowLeft className="size-4" /> Voltar ao site
          </Link>
          <ThemeToggle />
        </div>

        <motion.div
          className="mx-auto my-auto w-full max-w-sm py-10"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="mt-8 text-3xl font-extrabold lg:mt-0">Entrar</h1>
          <p className="mt-2 text-sm text-suave">Use suas credenciais de administrador ou editor.</p>

          <form onSubmit={entrar} noValidate className="mt-8 space-y-5">
            {erroGeral && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }}
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                {erroGeral}
              </motion.p>
            )}
            <Input label="E-mail" type="email" autoComplete="username" autoFocus {...form.campo('email')} />
            <div className="relative">
              <Input label="Senha" type={mostrarSenha ? 'text' : 'password'} autoComplete="current-password" className="pr-11" {...form.campo('senha')} />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                className="absolute top-[2.15rem] right-3 rounded-lg p-1 text-suave transition hover:text-texto"
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {mostrarSenha ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
            <Button type="submit" tamanho="lg" className="w-full" carregando={enviando} icone={<LogIn className="size-5" />}>
              Entrar
            </Button>
          </form>

          {import.meta.env.DEV && (
            <div className="mt-8 rounded-xl border border-dashed border-borda p-4 text-xs text-suave">
              <p className="mb-1 font-semibold text-texto">Usuários de demonstração</p>
              <p>admin@senac.br · Admin@123</p>
              <p>editor@senac.br · Editor@123</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
