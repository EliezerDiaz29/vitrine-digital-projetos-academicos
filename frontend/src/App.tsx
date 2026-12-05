import { ThemeProvider } from '@/contexts/ThemeContext'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

export default function App() {
  return (
    <ThemeProvider>
      <main className="container-app flex items-center justify-between py-20">
        <h1 className="texto-gradiente text-4xl font-extrabold">Vitrine Digital de Projetos Acadêmicos</h1>
        <ThemeToggle />
      </main>
    </ThemeProvider>
  )
}
