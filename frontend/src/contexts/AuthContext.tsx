import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { authService } from '@/services/authService'
import { TOKEN_KEY } from '@/services/api'
import type { Papel, Usuario } from '@/types'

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

const tokenSalvo = () => {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

/** Sessão do usuário administrativo (JWT salvo no localStorage). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [verificando, setVerificando] = useState(() => !!tokenSalvo())

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUsuario(null)
  }, [])

  // Valida o token salvo consultando o perfil.
  useEffect(() => {
    if (!tokenSalvo()) return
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

  const login = useCallback(async (email: string, senha: string) => {
    const { token, usuario: u } = await authService.login(email, senha)
    localStorage.setItem(TOKEN_KEY, token)
    setUsuario(u)
    return u
  }, [])

  const temPapel = useCallback((...papeis: Papel[]) => !!usuario && papeis.includes(usuario.papel), [usuario])

  const valor = useMemo(
    () => ({ usuario, verificando, autenticado: !!usuario, login, logout, temPapel, atualizarUsuario: setUsuario }),
    [usuario, verificando, login, logout, temPapel],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
