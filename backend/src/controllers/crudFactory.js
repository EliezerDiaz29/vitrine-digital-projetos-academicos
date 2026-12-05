import { Op } from 'sequelize';
import AppError from '../utils/AppError.js';
import { parsePagination, paginationMeta } from '../utils/pagination.js';

const pick = (obj, fields) =>
  Object.fromEntries(fields.filter((f) => obj[f] !== undefined).map((f) => [f, obj[f] === '' ? null : obj[f]]));

/**
 * Gera um controller CRUD padrão (index, show, store, update, destroy) para um model.
 *
 * @param {import('sequelize').ModelStatic<any>} Model
 * @param {object} options
 * @param {string[]} options.fields        Campos aceitos no corpo da requisição.
 * @param {string[]} [options.searchFields] Campos pesquisados com ?q=.
 * @param {Function} [options.include]     Includes do Sequelize (função para evitar estado compartilhado).
 * @param {Array}    [options.order]       Ordenação padrão.
 * @param {Function} [options.attributes]  Atributos extras (ex.: contagens).
 * @param {Function} [options.filters]     (query) => objeto where adicional.
 * @param {Function} [options.prepare]     (dados, { registro, req }) => dados ajustados antes de salvar.
 * @param {Function} [options.afterSave]   (registro, { req }) => efeitos após salvar.
 * @param {Function} [options.beforeDestroy] (registro) => validações antes de excluir.
 * @param {string}   options.label         Nome amigável para mensagens.
 * @param {boolean}  [options.feminino]    Concordância das mensagens ("encontrada").
 */
export default function crudFactory(Model, options) {
  const {
    fields,
    searchFields = ['nome'],
    include = () => [],
    order = [['nome', 'ASC']],
    attributes,
    filters = () => ({}),
    prepare = async (dados) => dados,
    afterSave = async () => {},
    beforeDestroy = async () => {},
    label = 'Registro',
    feminino = false,
  } = options;

  const buscar = async (id) => {
    const registro = await Model.findByPk(id, { include: include(), attributes: attributes?.() });
    if (!registro) throw AppError.notFound(`${label} não encontrad${feminino ? 'a' : 'o'}.`);
    return registro;
  };

  return {
    async index(req, res) {
      const paginacao = parsePagination(req.query, { defaultLimit: 100, maxLimit: 500 });
      const where = { ...filters(req.query) };
      if (req.query.q?.trim()) {
        where[Op.or] = searchFields.map((f) => ({ [f]: { [Op.like]: `%${req.query.q.trim()}%` } }));
      }
      const { rows, count } = await Model.findAndCountAll({
        where,
        include: include(),
        attributes: attributes?.(),
        order,
        limit: paginacao.limit,
        offset: paginacao.offset,
        distinct: true,
      });
      res.json({ data: rows, meta: paginationMeta(count, paginacao) });
    },

    async show(req, res) {
      res.json(await buscar(req.params.id));
    },

    async store(req, res) {
      const dados = await prepare(pick(req.body, fields), { req });
      const registro = await Model.create(dados);
      await afterSave(registro, { req });
      res.status(201).json(await buscar(registro.id));
    },

    async update(req, res) {
      const registro = await buscar(req.params.id);
      const dados = await prepare(pick(req.body, fields), { registro, req });
      await registro.update(dados);
      await afterSave(registro, { req });
      res.json(await buscar(registro.id));
    },

    async destroy(req, res) {
      const registro = await buscar(req.params.id);
      await beforeDestroy(registro);
      await registro.destroy();
      res.status(204).end();
    },
  };
}
