/** Cadastro das edições da mostra (RF42, RF43). */
import { Op } from 'sequelize';
import { sequelize, Edicao } from '../models/index.js';
import crudFactory from './crudFactory.js';
import { uniqueSlug } from '../utils/slugify.js';

// Cada edição informa o total de trabalhos e quantos estão publicados.
export default crudFactory(Edicao, {
  label: 'Edição',
  feminino: true,
  fields: ['nome', 'ano', 'tema', 'descricao', 'data_inicio', 'data_fim', 'local', 'ativa'],
  searchFields: ['nome', 'tema'],
  order: [['ano', 'DESC'], ['id', 'DESC']],
  attributes: () => ({
    include: [
      [sequelize.literal('(SELECT COUNT(*) FROM trabalhos t WHERE t.edicao_id = Edicao.id)'), 'total_trabalhos'],
      [
        sequelize.literal(`(SELECT COUNT(*) FROM trabalhos t WHERE t.edicao_id = Edicao.id AND t.situacao = 'publicado')`),
        'total_publicados',
      ],
    ],
  }),
  async prepare(dados, { registro }) {
    // Só gera novo slug quando o nome muda (mantém estáveis os links já publicados).
    if (dados.nome && dados.nome !== registro?.nome) dados.slug = await uniqueSlug(Edicao, dados.nome, { ignoreId: registro?.id });
    return dados;
  },
  // Apenas uma edição pode ser a "ativa" (exibida por padrão na vitrine).
  async afterSave(registro) {
    if (registro.ativa) {
      await Edicao.update({ ativa: false }, { where: { id: { [Op.ne]: registro.id } } });
    }
  },
});
