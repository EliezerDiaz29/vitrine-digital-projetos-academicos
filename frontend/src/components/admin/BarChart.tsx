/** Gráfico usado no painel. */
import { motion } from 'framer-motion'
import { formatarNumero } from '@/utils/formatters'

// Uma barra: nome, valor e aparência.
export interface Barra {
  rotulo: string
  valor: number
  cor?: string
  destaque?: boolean
}

/** Gráfico de barras horizontais animado e acessível (sem bibliotecas externas). */
export function BarChart({ dados, rotuloAcessivel }: { dados: Barra[]; rotuloAcessivel: string }) {
  // A maior barra ocupa toda a largura.
  const maximo = Math.max(1, ...dados.map((d) => d.valor))
  return (
    <figure aria-label={rotuloAcessivel}>
      <ul className="space-y-3.5">
        {dados.map((d, i) => (
          <li key={d.rotulo}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className={`truncate ${d.destaque ? 'font-bold' : 'font-medium'}`}>{d.rotulo}</span>
              <span className="font-semibold tabular-nums text-suave">{formatarNumero(d.valor)}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-superficie-2">
              <motion.div
                className="h-full rounded-full"
                style={{ background: d.cor ?? 'linear-gradient(90deg, var(--color-senac-600), var(--color-senac-400))' }}
                initial={{ width: 0 }}
                whileInView={{ width: `${(d.valor / maximo) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </li>
        ))}
      </ul>
      {/* Mesmos dados em texto para leitores de tela. */}
      <figcaption className="sr-only">
        {dados.map((d) => `${d.rotulo}: ${d.valor}`).join('; ')}
      </figcaption>
    </figure>
  )
}
