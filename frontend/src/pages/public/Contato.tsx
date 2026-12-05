/** Página de contato com a organização da mostra. */
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, Input, Reveal, Textarea } from '@/components/ui'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm, validar } from '@/hooks/useForm'
import { publicService } from '@/services/publicService'
import { errosDeCampo, mensagemDeErro } from '@/services/api'
import { config } from '@/config'

// Formulário vazio.
const INICIAL = { nome: '', email: '', assunto: '', mensagem: '', consentimento_lgpd: false }

// Formulário validado, com consentimento da LGPD, e canais de contato.
export default function Contato() {
  useDocumentTitle('Contato')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  // Regras de cada campo.
  const form = useForm(INICIAL, {
    nome: [validar.obrigatorio('Informe seu nome.'), validar.minimo(3), validar.maximo(120)],
    email: [validar.obrigatorio('Informe seu e-mail.'), validar.email()],
    assunto: [validar.obrigatorio('Informe o assunto.'), validar.minimo(3), validar.maximo(160)],
    mensagem: [validar.obrigatorio('Escreva sua mensagem.'), validar.minimo(10, 'A mensagem deve ter ao menos 10 caracteres.'), validar.maximo(5000)],
    consentimento_lgpd: [validar.verdadeiro('É necessário concordar com o tratamento dos dados.')],
  })

  // Envia a mensagem e mostra a confirmação.
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.validarTudo()) return
    setEnviando(true)
    try {
      const resposta = await publicService.enviarContato(form.valores)
      toast.success(resposta.message)
      setEnviado(true)
      form.redefinir()
    } catch (erro) {
      form.setErros(errosDeCampo(erro))
      toast.error(mensagemDeErro(erro, 'Não foi possível enviar sua mensagem.'))
    } finally {
      setEnviando(false)
    }
  }

  // Canais configurados no .env.
  const canais = [
    { icone: Mail, titulo: 'E-mail', valor: config.contato.email, href: `mailto:${config.contato.email}` },
    { icone: Phone, titulo: 'Telefone', valor: config.contato.telefone, href: `tel:${config.contato.telefone.replace(/\D/g, '')}` },
    { icone: MapPin, titulo: 'Endereço', valor: config.contato.endereco },
  ].filter((c) => c.valor)

  return (
    <>
      <PageHeader
        migalhas={[{ rotulo: 'Contato' }]}
        titulo="Fale com a organização"
        subtitulo="Dúvidas sobre a mostra, inscrições de projetos ou parcerias? Envie sua mensagem."
      />

      <section className="container-app grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
        {/* Coluna com os canais e o aviso de privacidade. */}
        <div className="space-y-4">
          {canais.map(({ icone: Icone, titulo, valor, href }, i) => (
            <Reveal key={titulo} atraso={i * 0.08} direcao="direita">
              <div className="card flex items-start gap-4 p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-senac-50 text-senac-700 dark:bg-senac-500/10 dark:text-senac-300">
                  <Icone className="size-6" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-suave">{titulo}</h2>
                  {href ? (
                    <a href={href} className="font-semibold break-all hover:text-primaria">
                      {valor}
                    </a>
                  ) : (
                    <p className="font-semibold">{valor}</p>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal atraso={0.3} direcao="direita">
            <p className="rounded-lg border border-dashed border-borda p-5 text-xs leading-relaxed text-suave">
              Seus dados serão utilizados exclusivamente para responder a esta mensagem, conforme a Lei Geral de Proteção de Dados
              Pessoais (Lei nº 13.709/2018).
            </p>
          </Reveal>
        </div>

        <Reveal>
          <div className="card relative overflow-hidden p-6 md:p-8">
            {/* Alterna entre o formulário e a mensagem de sucesso. */}
            <AnimatePresence mode="wait">
              {enviado ? (
                <motion.div
                  key="sucesso"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center py-12 text-center"
                  role="status"
                >
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}>
                    <CheckCircle2 className="size-20 text-emerald-500" />
                  </motion.span>
                  <h2 className="mt-4 text-2xl font-bold">Mensagem enviada!</h2>
                  <p className="mt-2 text-suave">Obrigado pelo contato. Responderemos em breve.</p>
                  <Button variante="contorno" className="mt-6" onClick={() => setEnviado(false)}>
                    Enviar outra mensagem
                  </Button>
                </motion.div>
              ) : (
                <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={enviar} noValidate className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="Nome" obrigatorio autoComplete="name" {...form.campo('nome')} />
                    <Input label="E-mail" type="email" obrigatorio autoComplete="email" {...form.campo('email')} />
                  </div>
                  <Input label="Assunto" obrigatorio {...form.campo('assunto')} />
                  <Textarea label="Mensagem" obrigatorio rows={6} {...form.campo('mensagem')} ajuda={`${form.valores.mensagem.length}/5000`} />
                  <div>
                    <label className="flex cursor-pointer items-start gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={form.valores.consentimento_lgpd}
                        onChange={(e) => form.definir('consentimento_lgpd', e.target.checked)}
                        className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-senac-700"
                        aria-invalid={!!form.erros.consentimento_lgpd}
                      />
                      <span className="text-suave">
                        Concordo com o tratamento dos meus dados pessoais para fins de resposta a este contato, conforme a LGPD.
                      </span>
                    </label>
                    {form.erros.consentimento_lgpd && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                        {form.erros.consentimento_lgpd}
                      </p>
                    )}
                  </div>
                  <Button type="submit" tamanho="lg" carregando={enviando} icone={<Send className="size-5" />} className="w-full sm:w-auto">
                    Enviar mensagem
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </section>
    </>
  )
}
