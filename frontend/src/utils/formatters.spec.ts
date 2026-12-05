/** Testes das funções de formatação. */
import { describe, expect, it } from 'vitest'
import { formatarData, formatarNumero, formatarTamanho, formatarTitulacao, iniciais, pluralizar, resumir, youtubeEmbed } from './formatters'

// Grupo de casos relacionados.
describe('formatters', () => {
  it('formata números e plurais em pt-BR', () => {
    expect(formatarNumero(12532)).toBe('12.532')
    expect(pluralizar(1, 'trabalho')).toBe('1 trabalho')
    expect(pluralizar(3, 'trabalho')).toBe('3 trabalhos')
    expect(pluralizar(2, 'mensagem', 'mensagens')).toBe('2 mensagens')
  })

  it('formata datas sem deslocar o dia por causa do fuso', () => {
    expect(formatarData('2026-11-16')).toBe('16 de novembro de 2026')
    expect(formatarData(null)).toBe('')
  })

  it('formata tamanhos de arquivo', () => {
    expect(formatarTamanho(500)).toBe('500 B')
    expect(formatarTamanho(2048)).toBe('2.0 KB')
    expect(formatarTamanho(3 * 1024 * 1024)).toBe('3.0 MB')
  })

  it('gera iniciais ignorando títulos acadêmicos', () => {
    expect(iniciais('Prof. Dr. Ricardo Albuquerque')).toBe('RA')
    expect(iniciais('Ana Clara Martins')).toBe('AC')
  })

  it('resume textos longos sem cortar palavras', () => {
    expect(resumir('curto', 10)).toBe('curto')
    expect(resumir('uma frase bastante longa para cortar', 15)).toBe('uma frase…')
  })

  it('traduz a titulação', () => {
    expect(formatarTitulacao('doutor')).toBe('Doutor(a)')
    expect(formatarTitulacao(null)).toBe('')
  })

  it('converte links do YouTube para o embed sem cookies', () => {
    expect(youtubeEmbed('https://www.youtube.com/watch?v=aircAruvnKk')).toBe('https://www.youtube-nocookie.com/embed/aircAruvnKk')
    expect(youtubeEmbed('https://youtu.be/aircAruvnKk')).toBe('https://www.youtube-nocookie.com/embed/aircAruvnKk')
    expect(youtubeEmbed('https://vimeo.com/123')).toBeNull()
  })
})
