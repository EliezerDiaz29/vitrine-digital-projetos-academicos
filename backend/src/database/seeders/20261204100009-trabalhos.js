import {
  TRABALHOS,
  TRABALHO_AUTORES,
  TRABALHO_ORIENTADORES,
  TRABALHO_PALAVRAS,
  LINKS,
} from '../seed-data/dados.js';

/** Trabalhos com autores, orientadores, palavras-chave e links. */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    const comDatas = (r) => ({ ...r, created_at: agora, updated_at: agora });

    await queryInterface.bulkInsert(
      'trabalhos',
      TRABALHOS.map(({ palavras, publicado_em, ...t }) =>
        comDatas({ ...t, publicado_em: publicado_em ? new Date(publicado_em) : null, criado_por: 1, atualizado_por: 1 }),
      ),
    );
    await queryInterface.bulkInsert('trabalho_autores', TRABALHO_AUTORES.map(comDatas));
    await queryInterface.bulkInsert('trabalho_orientadores', TRABALHO_ORIENTADORES.map(comDatas));
    await queryInterface.bulkInsert('trabalho_palavras', TRABALHO_PALAVRAS.map(comDatas));
    await queryInterface.bulkInsert('links', LINKS.map(comDatas));
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('links', null, {});
    await queryInterface.bulkDelete('trabalho_palavras', null, {});
    await queryInterface.bulkDelete('trabalho_orientadores', null, {});
    await queryInterface.bulkDelete('trabalho_autores', null, {});
    await queryInterface.bulkDelete('trabalhos', null, {});
  },
};
