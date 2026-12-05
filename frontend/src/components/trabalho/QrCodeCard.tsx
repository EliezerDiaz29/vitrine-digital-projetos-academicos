/** Código QR do trabalho. */
import { useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { QrCode } from 'lucide-react'

/** QR Code que leva direto à página do projeto (útil em pôsteres impressos). */
export function QrCodeCard({ url, nomeArquivo }: { url: string; nomeArquivo: string }) {
  const container = useRef<HTMLDivElement>(null)

  // Converte o desenho em PNG e inicia o download.
  const baixar = () => {
    const canvas = container.current?.querySelector('canvas')
    if (!canvas) return
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `qrcode-${nomeArquivo}.png`
    link.click()
  }

  return (
    <div className="card p-5 text-center">
      <h3 className="mb-3 flex items-center justify-center gap-2 text-sm font-bold">
        <QrCode className="size-4 text-laranja-500" /> Acesso rápido
      </h3>
      <div ref={container} className="mx-auto w-fit rounded-md bg-white p-3">
        <QRCodeCanvas value={url} size={148} fgColor="#002a52" level="M" marginSize={0} aria-label="QR Code do trabalho" role="img" />
      </div>
      <p className="mt-3 text-xs text-suave">Aponte a câmera do celular para abrir este projeto.</p>
      <button type="button" onClick={baixar} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primaria hover:underline">
        Baixar QR Code
      </button>
    </div>
  )
}
