/** Seleção de arquivos para envio. */
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { UploadCloud } from 'lucide-react'

// Restrições e andamento do envio.
interface FileDropzoneProps {
  aoSelecionar: (arquivos: File[]) => void
  aceitar?: string
  tamanhoMaxMb?: number
  desabilitado?: boolean
  progresso?: number | null
  descricao?: string
}

/** Área de upload com arrastar-e-soltar, validação de tamanho e barra de progresso. */
export function FileDropzone({ aoSelecionar, aceitar = 'image/jpeg,image/png,image/webp,image/gif,application/pdf', tamanhoMaxMb = 10, desabilitado, progresso, descricao }: FileDropzoneProps) {
  // Destaque visual durante o arraste e aviso de arquivos recusados.
  const [arrastando, setArrastando] = useState(false)
  const [aviso, setAviso] = useState('')
  const input = useRef<HTMLInputElement>(null)

  // Separa os arquivos válidos, limitados a dez por vez.
  const processar = (lista: FileList | null) => {
    if (!lista?.length) return
    const tipos = aceitar.split(',')
    const validos = Array.from(lista).filter((f) => tipos.includes(f.type) && f.size <= tamanhoMaxMb * 1024 * 1024)
    const recusados = lista.length - validos.length
    setAviso(recusados ? `${recusados} arquivo(s) ignorado(s): tipo não permitido ou maior que ${tamanhoMaxMb} MB.` : '')
    if (validos.length) aoSelecionar(validos.slice(0, 10))
  }

  return (
    <div>
      <motion.button
        type="button"
        disabled={desabilitado}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setArrastando(true)
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(e) => {
          e.preventDefault()
          setArrastando(false)
          processar(e.dataTransfer.files)
        }}
        animate={{ scale: arrastando ? 1.02 : 1 }}
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          arrastando ? 'border-laranja-500 bg-laranja-50 dark:bg-laranja-500/10' : 'border-borda hover:border-senac-400 hover:bg-superficie-2/50'
        }`}
      >
        <motion.span animate={{ y: arrastando ? -6 : 0 }} className="mb-3 grid size-14 place-items-center rounded-lg bg-senac-50 text-senac-600 dark:bg-senac-500/10 dark:text-senac-300">
          <UploadCloud className="size-7" />
        </motion.span>
        <span className="font-semibold">{arrastando ? 'Solte os arquivos aqui' : 'Arraste arquivos ou clique para selecionar'}</span>
        <span className="mt-1 text-xs text-suave">{descricao ?? `JPG, PNG, WEBP, GIF ou PDF, até ${tamanhoMaxMb} MB cada, máx. 10 por vez`}</span>
        {typeof progresso === 'number' && (
          <span className="absolute inset-x-0 bottom-0 h-1.5 bg-superficie-2">
            <motion.span className="block h-full bg-gradient-to-r from-senac-500 to-laranja-500" animate={{ width: `${progresso}%` }} />
          </span>
        )}
      </motion.button>
      {/* Campo nativo escondido, aberto pelo botão acima. */}
      <input ref={input} type="file" multiple accept={aceitar} className="hidden" onChange={(e) => { processar(e.target.files); e.target.value = '' }} aria-label="Selecionar arquivos" />
      {aviso && <p role="alert" className="mt-2 text-xs font-medium text-laranja-600">{aviso}</p>}
    </div>
  )
}
