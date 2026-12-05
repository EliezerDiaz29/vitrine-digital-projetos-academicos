import { useAuth } from '@/contexts/AuthContext'

export default function Dashboard() {
  const { usuario, logout } = useAuth()
  return (
    <section className="container-app py-10">
      <h1 className="text-3xl font-extrabold">Olá, {usuario?.nome}</h1>
      <button type="button" onClick={logout} className="mt-4 text-primaria underline">
        Sair
      </button>
    </section>
  )
}
