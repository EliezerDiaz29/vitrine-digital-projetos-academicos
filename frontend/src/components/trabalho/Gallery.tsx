/** Imagens de um trabalho. */
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Maximize2 } from 'lucide-react'
import { Lightbox } from './Lightbox'
import type { Arquivo } from '@/types'

/** Galeria de imagens em mosaico (RF27) que abre o Lightbox ao clicar. */
export function Gallery({ imagens }: { imagens: Arquivo[] }) {
  // Posição da imagem ampliada.
  const [aberta, setAberta] = useState<number | null>(null)
  if (!imagens.length) return null

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {/* A primeira imagem ocupa um espaço maior. */}
        {imagens.map((img, i) => (
          <motion.li
            key={img.id}
            className={i === 0 ? 'col-span-2 row-span-2' : ''}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <button
              type="button"
              onClick={() => setAberta(i)}
              className="group relative block size-full overflow-hidden rounded-lg bg-superficie-2"
              aria-label={`Ampliar: ${img.texto_alternativo ?? `imagem ${i + 1}`}`}
            >
              <img
                src={i === 0 ? img.url : img.miniatura_url}
                alt={img.texto_alternativo ?? ''}
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] size-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 grid place-items-center bg-senac-950/0 opacity-0 transition group-hover:bg-senac-950/40 group-hover:opacity-100">
                <Maximize2 className="size-7 text-white" />
              </span>
            </button>
          </motion.li>
        ))}
      </ul>
      <Lightbox imagens={imagens} indice={aberta} aoFechar={() => setAberta(null)} aoMudar={setAberta} />
    </>
  )
}
