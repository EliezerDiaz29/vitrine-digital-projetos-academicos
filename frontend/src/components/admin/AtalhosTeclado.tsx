/** Atalhos de teclado do painel, disponíveis somente depois do login. */
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { MENU_ADMIN } from './navegacaoAdmin'

/** Não dispara atalhos enquanto a pessoa escreve ou escolhe uma opção. */
const estaDigitando = (alvo: EventTarget | null) =>
  alvo instanceof HTMLElement && (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName))

/** Atalhos que não são de navegação entre páginas. */
const GERAIS = [
  { teclas: ['Ctrl+B'], acao: 'Recolher ou abrir o menu lateral' },
  { teclas: ['Ctrl+K'], acao: 'Ir para o campo de pesquisa' },
  { teclas: ['Ctrl+L'], acao: 'Alternar tema claro e escuro' },
  { teclas: ['Ctrl+Q'], acao: 'Sair' },
  { teclas: ['Ctrl+/'], acao: 'Mostrar esta lista' },
  { teclas: ['Tab'], acao: 'Avançar entre os controles (Shift+Tab volta)' },
  { teclas: ['↑', '↓'], acao: 'Percorrer o menu lateral' },
  { teclas: ['Esc'], acao: 'Fechar janelas e menus' },
]

interface AtalhosTecladoProps {
  ajudaAberta: boolean
  aoMudarAjuda: (aberta: boolean) => void
  aoAlternarMenu: () => void
}

export function AtalhosTeclado({ ajudaAberta, aoMudarAjuda, aoAlternarMenu }: AtalhosTecladoProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { temPapel, logout } = useAuth()
  const { alternarTema } = useTheme()

  // Somente as páginas que o perfil pode abrir.
  const paginas = MENU_ADMIN.flatMap((g) => g.itens).filter((i) => !i.papeis || temPapel(...i.papeis))

  // Ao entrar e a cada troca de página, o foco vai para o conteúdo, pronto para o teclado.
  useEffect(() => {
    const ativo = document.activeElement
    if (!estaDigitando(ativo)) document.getElementById('conteudo')?.focus({ preventScroll: true })
  }, [pathname])

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      // Somente Ctrl (ou Cmd) + tecla. AltGr chega como Ctrl + Alt e é ignorado.
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.defaultPrevented) return
      const tecla = e.key.toLowerCase()
      if (e.shiftKey && tecla !== '/') return
      if (document.querySelector('[role="dialog"]')) return

      const destino = paginas.find((p) => p.atalho === tecla)
      // Atalhos que trocam de página ou saem ficam suspensos durante a digitação, para não perder o texto.
      const trocaDePagina = !!destino || tecla === 'q'
      if (trocaDePagina && estaDigitando(e.target)) return

      let acao: (() => void) | undefined
      if (destino) acao = () => navigate(destino.para)
      else if (tecla === 'b') acao = aoAlternarMenu
      else if (tecla === 'k') acao = () => document.querySelector<HTMLInputElement>('#conteudo input[type="search"]')?.focus()
      else if (tecla === 'l') acao = () => alternarTema()
      else if (tecla === 'q') acao = logout
      else if (tecla === '/') acao = () => aoMudarAjuda(true)
      if (!acao) return

      // Impede a função padrão do navegador; tecla mantida pressionada não repete a ação.
      e.preventDefault()
      if (!e.repeat) acao()
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  })

  const lista = [
    ...paginas.map((p) => ({ teclas: [`Ctrl+${p.atalho.toUpperCase()}`], acao: `Abrir ${p.rotulo}` })),
    ...GERAIS,
  ]

  return (
    <Modal aberto={ajudaAberta} aoFechar={() => aoMudarAjuda(false)} titulo="Atalhos de teclado" descricao="Segure Ctrl e aperte a tecla indicada." largura="lg">
      <dl className="grid gap-x-8 sm:grid-cols-2">
        {lista.map(({ teclas, acao }) => (
          <div key={acao} className="flex items-center justify-between gap-3 border-b border-borda/60 py-2.5 text-sm">
            <dt className="text-suave">{acao}</dt>
            <dd className="flex shrink-0 gap-1">
              {teclas.map((t) => (
                <kbd key={t} className="min-w-7 rounded-sm border border-borda bg-superficie-2 px-2 py-0.5 text-center font-sans text-xs font-semibold">
                  {t}
                </kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Modal>
  )
}
