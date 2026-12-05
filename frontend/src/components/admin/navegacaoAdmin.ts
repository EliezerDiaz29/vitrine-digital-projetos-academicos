/** Itens do menu do painel. */
import {
  BookOpenText,
  Building2,
  CalendarRange,
  FilePlus2,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Layers,
  Mail,
  Tags,
  UserCog,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Papel } from '@/types'

// Um link do menu.
export interface ItemMenu {
  para: string
  rotulo: string
  icone: LucideIcon
  papeis?: Papel[]
  fim?: boolean
  /** Tecla usada junto com Ctrl para abrir a página. */
  atalho: string
}

// Um grupo de links com título.
export interface GrupoMenu {
  titulo: string
  itens: ItemMenu[]
}

/** Estrutura do menu administrativo; itens com "papeis" só aparecem para esses perfis. */
export const MENU_ADMIN: GrupoMenu[] = [
  {
    titulo: 'Geral',
    itens: [
      { atalho: '1', para: '/admin', rotulo: 'Painel', icone: LayoutDashboard, fim: true },
      { atalho: '2', para: '/admin/trabalhos', rotulo: 'Trabalhos', icone: FolderKanban },
      { atalho: 'i', para: '/admin/trabalhos/novo', rotulo: 'Novo trabalho', icone: FilePlus2 },
    ],
  },
  {
    titulo: 'Cadastros',
    itens: [
      { atalho: '3', para: '/admin/autores', rotulo: 'Autores', icone: Users },
      { atalho: '4', para: '/admin/orientadores', rotulo: 'Orientadores', icone: UserRound },
      { atalho: '5', para: '/admin/palavras-chave', rotulo: 'Palavras-chave', icone: Tags },
      { atalho: '7', para: '/admin/areas', rotulo: 'Áreas e subáreas', icone: Layers, papeis: ['admin'] },
      { atalho: '8', para: '/admin/edicoes', rotulo: 'Edições', icone: CalendarRange, papeis: ['admin'] },
      { atalho: '9', para: '/admin/instituicoes', rotulo: 'Instituições', icone: Building2, papeis: ['admin'] },
      { atalho: '0', para: '/admin/cursos', rotulo: 'Cursos', icone: GraduationCap, papeis: ['admin'] },
    ],
  },
  {
    titulo: 'Administração',
    itens: [
      { atalho: 'u', para: '/admin/usuarios', rotulo: 'Usuários', icone: UserCog, papeis: ['admin'] },
      { atalho: 'm', para: '/admin/mensagens', rotulo: 'Mensagens', icone: Mail, papeis: ['admin'] },
      { atalho: '6', para: '/admin/perfil', rotulo: 'Meu perfil', icone: BookOpenText },
    ],
  },
]
