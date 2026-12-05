/** Preparação do ambiente de testes. */
import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { server } from './server'
import { api } from '@/services/api'

// O XHR do jsdom aplica regras de CORS às respostas simuladas; o adaptador fetch do Node não.
api.defaults.adapter = 'fetch'

// A cena 3D (WebGL) não roda no jsdom: substituída por um marcador.
vi.mock('@/components/three/Scene3D', () => ({
  Scene3D: () => null,
}))

// APIs do navegador ausentes no jsdom.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
})

class ObservadorFalso {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
Object.defineProperty(window, 'IntersectionObserver', { writable: true, value: ObservadorFalso })
Object.defineProperty(window, 'ResizeObserver', { writable: true, value: ObservadorFalso })
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
Element.prototype.scrollIntoView = vi.fn()

// Liga a API simulada e limpa tudo entre os testes.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  cleanup()
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})
afterAll(() => server.close())
