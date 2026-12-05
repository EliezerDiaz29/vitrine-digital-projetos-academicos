import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/PageHeader'
import { TrabalhoGrid } from '@/components/trabalho/TrabalhoGrid'
import { Button, ConfirmDialog, EmptyState } from '@/components/ui'
import { useFavoritos } from '@/contexts/FavoritesContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { pluralizar } from '@/utils/formatters'

/** Lista de trabalhos favoritados pelo visitante (salva no navegador). */
export default function Favoritos() {
  useDocumentTitle('Meus favoritos')
  const { favoritos, total, limparFavoritos } = useFavoritos()
  // Controle da confirmação para limpar a lista.
  const [confirmando, setConfirmando] = useState(false)

  return (
    <>
      <PageHeader
        migalhas={[{ rotulo: 'Favoritos' }]}
        titulo="Meus favoritos"
        subtitulo="Os trabalhos que você favoritou ficam salvos neste navegador, sem necessidade de cadastro."
        acoes={
          total > 0 && (
            <Button variante="contorno" icone={<Trash2 className="size-4" />} onClick={() => setConfirmando(true)}>
              Limpar lista
            </Button>
          )
        }
      />

      <section className="container-app py-12">
        {total > 0 && <p className="mb-6 text-sm font-semibold text-suave">{pluralizar(total, 'trabalho salvo', 'trabalhos salvos')}</p>}
        {/* Cartões salvos ou o convite para explorar. */}
        <TrabalhoGrid
          trabalhos={favoritos}
          vazio={
            <EmptyState
              icone={<Heart className="size-8" />}
              titulo="Você ainda não tem favoritos"
              descricao="Toque no coração de qualquer trabalho para guardá-lo aqui e consultar depois."
              acao={
                <Link to="/vitrine" className="inline-flex h-11 items-center rounded-md bg-senac-700 px-5 font-semibold text-white transition hover:bg-senac-800 dark:bg-senac-500">
                  Explorar a vitrine
                </Link>
              }
            />
          }
        />
      </section>

      {/* Confirmação antes de apagar tudo. */}
      <ConfirmDialog
        aberto={confirmando}
        titulo="Limpar favoritos?"
        mensagem="Todos os trabalhos serão removidos da sua lista de favoritos. Esta ação não pode ser desfeita."
        textoConfirmar="Limpar lista"
        aoCancelar={() => setConfirmando(false)}
        aoConfirmar={() => {
          limparFavoritos()
          setConfirmando(false)
          toast.success('Lista de favoritos limpa.')
        }}
      />
    </>
  )
}
