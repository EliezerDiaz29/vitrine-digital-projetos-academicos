import { ThemeProvider } from '@/contexts/ThemeContext'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { Scene3D } from '@/components/three/Scene3D'

export default function App() {
  return (
    <ThemeProvider>
      <main className="container-app grid min-h-screen items-center gap-8 py-10 lg:grid-cols-2">
        <div>
          <h1 className="texto-gradiente text-5xl font-extrabold">Vitrine Digital de Projetos Acadêmicos</h1>
          <ThemeToggle className="mt-6" />
        </div>
        <Scene3D className="h-[420px]" />
      </main>
    </ThemeProvider>
  )
}
