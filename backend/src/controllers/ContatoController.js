import { Contato } from '../models/index.js';
import crudFactory from './crudFactory.js';

const base = crudFactory(Contato, {
  label: 'Mensagem',
  feminino: true,
  fields: ['lida'],
  searchFields: ['nome', 'email', 'assunto', 'mensagem'],
  order: [['lida', 'ASC'], ['created_at', 'DESC']],
  filters: (query) => (query.lida === undefined ? {} : { lida: query.lida === 'true' }),
});

/** Mensagens recebidas pelo formulário de contato (criadas via POST /public/contatos). */
export default {
  index: base.index,
  show: base.show,
  /** PATCH /admin/contatos/:id — marca como lida/não lida. */
  patch: base.update,
  destroy: base.destroy,
};
