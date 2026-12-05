import type { ReactNode } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import type { Papel } from '@/types'

/**
 * Protege rotas da área administrativa (RF31 / CA07):
 * sem sessão, redireciona ao login; sem o papel exigido, mostra acesso negado.
 */
export function ProtectedRoute({ papeis, children }: { papeis?: Papel[]; children?: ReactNode }) {
  const { autenticado, verificando, temPapel } = useAuth()
  const location = useLocation()

  // Aguarda a conferência do token salvo.
  if (verificando) return <Spinner texto="Verificando sessão…" />

  // Guarda a página pedida para voltar a ela depois do login.
  if (!autenticado) {
    return <Navigate to="/admin/login" replace state={{ de: location.pathname + location.search }} />
  }

  // Usuário autenticado, mas sem o perfil necessário.
  if (papeis && !temPapel(...papeis)) {
    return (
      <div className="p-6">
        <EmptyState
          icone={<ShieldAlert className="size-8" />}
          titulo="Acesso restrito"
          descricao="Seu perfil não tem permissão para acessar esta página."
          acao={
            <Link to="/admin" className="font-semibold text-primaria hover:underline">
              Voltar ao painel
            </Link>
          }
        />
      </div>
    )
  }

  // Funciona envolvendo um componente ou como rota pai.
  return children ? <>{children}</> : <Outlet />
}
