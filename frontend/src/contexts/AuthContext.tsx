/** Contexto de autenticação da área restrita. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { authService } from '@/services/authService'
import { TOKEN_KEY } from '@/services/api'
import { AvisoInatividade } from '@/components/auth/AvisoInatividade'
import { useInatividade } from '@/hooks/useInatividade'
import { definirLimite, encerrarRegistro, registrarAtividade, sessaoVencida } from '@/utils/sessao'
import type { Papel, Usuario } from '@/types'

// O que o restante da aplicação pode consultar e acionar.
interface AuthContextValue {
  usuario: Usuario | null
  /** true enquanto valida o token salvo ao abrir a aplicação. */
  verificando: boolean
  autenticado: boolean
  login: (email: string, senha: string) => Promise<Usuario>
  logout: () => void
  temPapel: (...papeis: Papel[]) => boolean
  atualizarUsuario: (usuario: Usuario) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

// Leitura segura do token (o armazenamento pode estar bloqueado).
const tokenSalvo = () => {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

/** Sessão do usuário administrativo (JWT salvo no localStorage). */
export function AuthProvider({ children }: { children: ReactNode }) {
  // Usuário logado e indicador de conferência inicial.
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [verificando, setVerificando] = useState(() => !!tokenSalvo())
  // Token deixado em um navegador parado além do limite: a sessão não é retomada.
  const [venceuFechado] = useState(() => {
    if (!tokenSalvo() || !sessaoVencida()) return false
    localStorage.removeItem(TOKEN_KEY)
    encerrarRegistro()
    return true
  })

  // Apaga o token e o usuário.
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    encerrarRegistro()
    setUsuario(null)
  }, [])

  // Valida o token salvo consultando o perfil.
  useEffect(() => {
    if (!tokenSalvo()) {
      setVerificando(false)
      return
    }
    let ativo = true
    authService
      .perfil()
      .then((u) => ativo && setUsuario(u))
      .catch(() => ativo && localStorage.removeItem(TOKEN_KEY))
      .finally(() => ativo && setVerificando(false))
    return () => {
      ativo = false
    }
  }, [])

  // Token expirado durante o uso (interceptor do axios dispara este evento).
  useEffect(() => {
    const aoExpirar = () => {
      if (!tokenSalvo()) return
      logout()
      toast.warning('Sua sessão expirou. Faça login novamente.')
    }
    window.addEventListener('auth:expirada', aoExpirar)
    return () => window.removeEventListener('auth:expirada', aoExpirar)
  }, [logout])

  // Autentica, guarda o token e o usuário.
  const login = useCallback(async (email: string, senha: string) => {
    const { token, usuario: u, inatividadeMinutos } = await authService.login(email, senha)
    localStorage.setItem(TOKEN_KEY, token)
    definirLimite(inatividadeMinutos)
    registrarAtividade()
    setUsuario(u)
    return u
  }, [])

  // Verifica se o usuário tem um dos perfis informados.
  useEffect(() => {
    if (venceuFechado) toast.warning('Sessão encerrada por inatividade. Entre novamente.', { id: 'inatividade' })
  }, [venceuFechado])

  /** Encerra a sessão quando o tempo sem uso se esgota. */
  const encerrarPorInatividade = useCallback(() => {
    logout()
    toast.warning('Sessão encerrada por inatividade. Entre novamente.', { id: 'inatividade' })
  }, [logout])

  const { segundosRestantes, continuar } = useInatividade(!!usuario, encerrarPorInatividade, logout)

  const temPapel = useCallback((...papeis: Papel[]) => !!usuario && papeis.includes(usuario.papel), [usuario])

  // Memorizado para evitar renderizações desnecessárias.
  const valor = useMemo(
    () => ({ usuario, verificando, autenticado: !!usuario, login, logout, temPapel, atualizarUsuario: setUsuario }),
    [usuario, verificando, login, logout, temPapel],
  )

  return (
    <AuthContext.Provider value={valor}>
      {children}
      <AvisoInatividade segundos={segundosRestantes} aoContinuar={continuar} aoSair={logout} />
    </AuthContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
// Acesso ao contexto, com aviso caso falte o provedor.
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
