/** Testes dos componentes de interface. */
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Pagination } from './Pagination'
import { MultiSelect } from './MultiSelect'
import { TagInput } from './TagInput'
import { Modal } from './Modal'
import { Button } from './Button'
import { Input } from './Field'
import { EmptyState } from './EmptyState'
import { ChipTabs } from './ChipTabs'
import { Switch } from './Switch'

// Grupo de casos relacionados.
describe('Button', () => {
  it('fica desabilitado e sinaliza carregamento', () => {
    render(<Button carregando>Salvar</Button>)
    const botao = screen.getByRole('button', { name: 'Salvar' })
    expect(botao).toBeDisabled()
    expect(botao).toHaveAttribute('aria-busy', 'true')
  })
})

// Grupo de casos relacionados.
describe('Input', () => {
  it('associa rótulo, erro e aria-invalid (acessibilidade)', () => {
    render(<Input label="E-mail" erro="E-mail inválido." />)
    const campo = screen.getByLabelText('E-mail')
    expect(campo).toHaveAttribute('aria-invalid', 'true')
    expect(campo).toHaveAccessibleDescription('E-mail inválido.')
  })
})

// Grupo de casos relacionados.
describe('Pagination', () => {
  it('não renderiza com uma única página', () => {
    const { container } = render(<Pagination pagina={1} totalPaginas={1} aoMudar={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('mostra reticências, marca a página atual e navega', async () => {
    const aoMudar = vi.fn()
    render(<Pagination pagina={5} totalPaginas={12} aoMudar={aoMudar} />)
    expect(screen.getByRole('button', { name: '5' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByText('…')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Próxima página' }))
    expect(aoMudar).toHaveBeenCalledWith(6)
    await userEvent.click(screen.getByRole('button', { name: '12' }))
    expect(aoMudar).toHaveBeenCalledWith(12)
  })

  it('desabilita "anterior" na primeira página', () => {
    render(<Pagination pagina={1} totalPaginas={3} aoMudar={() => {}} />)
    expect(screen.getByRole('button', { name: 'Página anterior' })).toBeDisabled()
  })
})

function MultiSelectControlado({ maximo = 2 }: { maximo?: number }) {
  const [sel, setSel] = useState<number[]>([])
  return (
    <MultiSelect
      rotulo="Autores"
      ordenado
      maximo={maximo}
      selecionados={sel}
      aoMudar={setSel}
      opcoes={[
        { valor: 1, rotulo: 'Ana' },
        { valor: 2, rotulo: 'Bruno' },
        { valor: 3, rotulo: 'Carla' },
      ]}
    />
  )
}

// Grupo de casos relacionados.
describe('MultiSelect', () => {
  it('seleciona até o limite e bloqueia as demais opções (RN04)', async () => {
    const usuario = userEvent.setup()
    render(<MultiSelectControlado maximo={2} />)
    await usuario.click(screen.getByRole('button', { name: /Autores/ }))
    await usuario.click(screen.getByRole('option', { name: 'Ana' }).querySelector('button')!)
    await usuario.click(screen.getByRole('option', { name: 'Bruno' }).querySelector('button')!)
    expect(screen.getByText('(2/2)')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Carla' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('filtra pela busca, mostra a ordem e permite remover', async () => {
    const usuario = userEvent.setup()
    render(<MultiSelectControlado maximo={3} />)
    await usuario.click(screen.getByRole('button', { name: /Autores/ }))
    await usuario.type(screen.getByLabelText('Pesquisar Autores'), 'car')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await usuario.click(screen.getByRole('option', { name: 'Carla' }).querySelector('button')!)
    const selecionados = screen.getByRole('list', { name: 'Autores selecionados' })
    expect(within(selecionados).getByText('1º')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Remover Carla' }))
    await waitFor(() => expect(screen.queryByRole('list', { name: 'Autores selecionados' })).not.toBeInTheDocument())
  })
})

function TagsControladas() {
  const [tags, setTags] = useState<string[]>(['iot'])
  return <TagInput rotulo="Palavras-chave" valores={tags} aoMudar={setTags} />
}

// Grupo de casos relacionados.
describe('TagInput', () => {
  it('adiciona com Enter em minúsculas, ignora duplicadas e remove com Backspace', async () => {
    const usuario = userEvent.setup()
    render(<TagsControladas />)
    const campo = screen.getByLabelText(/Palavras-chave/)
    await usuario.type(campo, 'Robótica{Enter}')
    expect(screen.getByText('#robótica')).toBeInTheDocument()
    await usuario.type(campo, 'IOT{Enter}')
    expect(screen.getAllByText('#iot')).toHaveLength(1)
    await usuario.type(campo, '{Backspace}')
    await waitFor(() => expect(screen.queryByText('#robótica')).not.toBeInTheDocument())
  })
})

describe('Modal', () => {
  it('é um diálogo acessível que fecha com ESC', async () => {
    const aoFechar = vi.fn()
    render(
      <Modal aberto aoFechar={aoFechar} titulo="Editar área">
        <input aria-label="Nome" />
      </Modal>,
    )
    expect(screen.getByRole('dialog', { name: 'Editar área' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(aoFechar).toHaveBeenCalled()
  })

  it('não renderiza quando fechado', () => {
    render(
      <Modal aberto={false} aoFechar={() => {}} titulo="Oculto">
        conteúdo
      </Modal>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('ChipTabs e Switch', () => {
  it('marca a aba selecionada e informa a troca', async () => {
    const aoMudar = vi.fn()
    render(<ChipTabs grupo="t" rotuloAcessivel="Áreas" ativo="" aoMudar={aoMudar} itens={[{ valor: '', rotulo: 'Todas', contagem: 3 }, { valor: 'ti', rotulo: 'TI', contagem: 2 }]} />)
    expect(screen.getByRole('tab', { name: /Todas/ })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(screen.getByRole('tab', { name: /TI/ }))
    expect(aoMudar).toHaveBeenCalledWith('ti')
  })

  it('Switch expõe role="switch" com aria-checked', async () => {
    const aoMudar = vi.fn()
    render(<Switch rotulo="Destaque" ativo={false} aoMudar={aoMudar} />)
    const sw = screen.getByRole('switch', { name: 'Destaque' })
    expect(sw).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(sw)
    expect(aoMudar).toHaveBeenCalledWith(true)
  })
})

describe('EmptyState', () => {
  it('exibe título, descrição e ação', () => {
    render(<EmptyState titulo="Nada aqui" descricao="Tente novamente" acao={<button type="button">Limpar</button>} />)
    expect(screen.getByRole('status')).toHaveTextContent('Nada aqui')
    expect(screen.getByRole('button', { name: 'Limpar' })).toBeInTheDocument()
  })
})
