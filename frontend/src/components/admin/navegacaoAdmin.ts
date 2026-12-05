import {
  BookOpenText,
  Building2,
  CalendarRange,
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

export interface ItemMenu {
  para: string
  rotulo: string
  icone: LucideIcon
  papeis?: Papel[]
  fim?: boolean
}

export interface GrupoMenu {
  titulo: string
  itens: ItemMenu[]
}

/** Estrutura do menu administrativo; itens com "papeis" só aparecem para esses perfis. */
export const MENU_ADMIN: GrupoMenu[] = [
  {
    titulo: 'Geral',
    itens: [
      { para: '/admin', rotulo: 'Painel', icone: LayoutDashboard, fim: true },
      { para: '/admin/trabalhos', rotulo: 'Trabalhos', icone: FolderKanban },
    ],
  },
  {
    titulo: 'Cadastros',
    itens: [
      { para: '/admin/autores', rotulo: 'Autores', icone: Users },
      { para: '/admin/orientadores', rotulo: 'Orientadores', icone: UserRound },
      { para: '/admin/palavras-chave', rotulo: 'Palavras-chave', icone: Tags },
      { para: '/admin/areas', rotulo: 'Áreas e subáreas', icone: Layers, papeis: ['admin'] },
      { para: '/admin/edicoes', rotulo: 'Edições', icone: CalendarRange, papeis: ['admin'] },
      { para: '/admin/instituicoes', rotulo: 'Instituições', icone: Building2, papeis: ['admin'] },
      { para: '/admin/cursos', rotulo: 'Cursos', icone: GraduationCap, papeis: ['admin'] },
    ],
  },
  {
    titulo: 'Administração',
    itens: [
      { para: '/admin/usuarios', rotulo: 'Usuários', icone: UserCog, papeis: ['admin'] },
      { para: '/admin/mensagens', rotulo: 'Mensagens', icone: Mail, papeis: ['admin'] },
      { para: '/admin/perfil', rotulo: 'Meu perfil', icone: BookOpenText },
    ],
  },
]
