/** Chamadas de sessão e perfil. */
import { api } from './api'
import type { Item, Usuario } from '@/types'

export const authService = {
  /** POST /sessoes - cria a sessão e devolve o token JWT. */
  async login(email: string, senha: string) {
    const { data } = await api.post<Item<{ token: string; usuario: Usuario; inatividadeMinutos?: number }>>('/sessoes', { email, senha })
    return data.data
  },

  /** POST /sessoes/renovacao - novo token enquanto há uso. */
  async renovar() {
    const { data } = await api.post<Item<{ token: string; inatividadeMinutos?: number }>>('/sessoes/renovacao')
    return data.data
  },

  // Dados do usuário logado.
  async perfil() {
    const { data } = await api.get<Item<Usuario>>('/perfil')
    return data.data
  },

  // Troca da própria senha.
  async alterarSenha(senhaAtual: string, novaSenha: string) {
    await api.patch('/perfil/senha', { senhaAtual, novaSenha })
  },
}
