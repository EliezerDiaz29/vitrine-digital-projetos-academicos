import { api } from './api'
import type { Item, Usuario } from '@/types'

export const authService = {
  /** POST /sessoes — cria a sessão e devolve o token JWT. */
  async login(email: string, senha: string) {
    const { data } = await api.post<Item<{ token: string; usuario: Usuario }>>('/sessoes', { email, senha })
    return data.data
  },

  async perfil() {
    const { data } = await api.get<Item<Usuario>>('/perfil')
    return data.data
  },

  async alterarSenha(senhaAtual: string, novaSenha: string) {
    await api.patch('/perfil/senha', { senhaAtual, novaSenha })
  },
}
