/** Testes dos componentes de trabalho. */
import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import { TrabalhoCard } from './TrabalhoCard'
import { TrabalhoGrid } from './TrabalhoGrid'
import { Gallery } from './Gallery'
import { VideoEmbed } from './VideoEmbed'
import { DocumentList } from './DocumentList'
import { renderizar } from '@/test/utils'
import { DETALHE, TRABALHOS } from '@/test/fixtures'
import { FAVORITOS_KEY } from '@/contexts/FavoritesContext'

// Grupo de casos relacionados.
describe('TrabalhoCard', () => {
  it('exibe título, área, autores, instituição e link para os detalhes (RF19)', () => {
    renderizar(<TrabalhoCard trabalho={TRABALHOS[0]} />)
    expect(screen.getByRole('heading', { name: 'Assistente virtual com IA' })).toBeInTheDocument()
    expect(screen.getByText('Ana Clara Martins, Bruno Costa')).toBeInTheDocument()
    expect(screen.getByText('Senac, 2026')).toBeInTheDocument()
    expect(screen.getByText('Destaque')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ver detalhes de Assistente/ })).toHaveAttribute('href', '/trabalhos/assistente-virtual')
    expect(screen.getByRole('img', { name: 'Capa do projeto' })).toHaveAttribute('loading', 'lazy')
  })

  it('usa a cor e o ícone da área quando não há capa', () => {
    renderizar(<TrabalhoCard trabalho={TRABALHOS[1]} />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('favorita e desfavorita pelo botão do card', async () => {
    const { usuario } = renderizar(<TrabalhoCard trabalho={TRABALHOS[0]} />)
    await usuario.click(screen.getByRole('button', { name: /Adicionar "Assistente virtual com IA" aos favoritos/ }))
    expect(JSON.parse(localStorage.getItem(FAVORITOS_KEY)!)).toHaveLength(1)
    await usuario.click(screen.getByRole('button', { name: /Remover "Assistente virtual com IA" dos favoritos/ }))
    expect(JSON.parse(localStorage.getItem(FAVORITOS_KEY)!)).toHaveLength(0)
  })
})

describe('TrabalhoGrid', () => {
  it('mostra esqueletos durante o carregamento', () => {
    renderizar(<TrabalhoGrid trabalhos={[]} carregando quantidadeEsqueleto={3} />)
    expect(screen.getByLabelText('Carregando trabalhos')).toBeInTheDocument()
  })

  it('mostra o estado vazio personalizado (RF17)', () => {
    renderizar(<TrabalhoGrid trabalhos={[]} vazio={<p>Nenhum trabalho encontrado</p>} />)
    expect(screen.getByText('Nenhum trabalho encontrado')).toBeInTheDocument()
  })

  it('renderiza um card por trabalho', () => {
    renderizar(<TrabalhoGrid trabalhos={TRABALHOS} />)
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })
})

describe('Gallery + Lightbox (RF27)', () => {
  it('abre a imagem ampliada, navega pelo teclado e fecha com ESC', async () => {
    const { usuario } = renderizar(<Gallery imagens={DETALHE.imagens} />)
    await usuario.click(screen.getByRole('button', { name: 'Ampliar: Tela do chatbot' }))
    const dialogo = screen.getByRole('dialog', { name: 'Galeria de imagens' })
    expect(within(dialogo).getByText('1 / 2')).toBeInTheDocument()
    expect(within(dialogo).getByRole('img', { name: 'Tela do chatbot' })).toBeInTheDocument()

    await usuario.keyboard('{ArrowRight}')
    expect(within(dialogo).getByText('2 / 2')).toBeInTheDocument()

    await usuario.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('VideoEmbed (RF28)', () => {
  it('só carrega o iframe do YouTube após o clique', async () => {
    const { usuario } = renderizar(<VideoEmbed url={DETALHE.video_url!} titulo="Projeto" />)
    expect(document.querySelector('iframe')).toBeNull()
    await usuario.click(screen.getByRole('button', { name: 'Reproduzir vídeo: Projeto' }))
    expect(screen.getByTitle('Vídeo de apresentação: Projeto')).toHaveAttribute('src', expect.stringContaining('youtube-nocookie.com/embed/aircAruvnKk'))
  })

  it('para URLs que não são do YouTube, exibe um link externo', () => {
    renderizar(<VideoEmbed url="https://vimeo.com/1" titulo="Projeto" />)
    expect(screen.getByRole('link', { name: /Assistir ao vídeo/ })).toHaveAttribute('href', 'https://vimeo.com/1')
  })
})

describe('DocumentList (RF29)', () => {
  it('permite baixar e visualizar o PDF', async () => {
    const { usuario } = renderizar(<DocumentList documentos={DETALHE.documentos} />)
    expect(screen.getByRole('link', { name: /Baixar/ })).toHaveAttribute('href', 'http://img/p.pdf')
    await usuario.click(screen.getByRole('button', { name: /Visualizar/ }))
    expect(screen.getByRole('dialog', { name: 'Pôster do trabalho' })).toBeInTheDocument()
  })
})
