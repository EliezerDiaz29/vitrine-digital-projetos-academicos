import fs from 'node:fs/promises';
import path from 'node:path';
import env from '../../config/env.js';
import {
  TRABALHOS,
  AREAS,
  EDICOES,
  AUTORES,
  ORIENTADORES,
  TRABALHO_AUTORES,
  TRABALHO_ORIENTADORES,
} from '../seed-data/dados.js';
import { gerarImagem, gerarPdf } from '../seed-data/geradores.js';

const PASTA = (id) => `trabalhos/${id}`;

/**
 * Gera as imagens (2 ou 3 por trabalho) e um pôster em PDF para cada trabalho
 * não-rascunho, gravando os arquivos em UPLOAD_DIR e os registros na tabela.
 */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    const registros = [];

    for (const t of TRABALHOS) {
      const area = AREAS.find((a) => a.id === t.area_id);
      const quantidadeImagens = 2 + (t.id % 2);

      for (let i = 0; i < quantidadeImagens; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        const img = await gerarImagem(env.upload.dir, PASTA(t.id), `seed-${i + 1}`, {
          titulo: t.titulo,
          area: area.nome,
          cor: area.cor,
          variante: i,
        });
        registros.push({
          ...img,
          trabalho_id: t.id,
          tipo: 'imagem',
          nome_original: `imagem-${i + 1}.webp`,
          legenda: i === 0 ? 'Imagem de capa do projeto' : `Registro ${i + 1} do desenvolvimento`,
          texto_alternativo: `Ilustração ${i + 1} do trabalho "${t.titulo}"`,
          ordem: i + 1,
        });
      }

      if (t.situacao !== 'rascunho') {
        const autores = TRABALHO_AUTORES.filter((ta) => ta.trabalho_id === t.id)
          .map((ta) => AUTORES.find((a) => a.id === ta.autor_id).nome)
          .join(', ');
        const responsavel = TRABALHO_ORIENTADORES.find((to) => to.trabalho_id === t.id && to.tipo === 'responsavel');
        // eslint-disable-next-line no-await-in-loop
        const pdf = await gerarPdf(env.upload.dir, PASTA(t.id), 'poster', {
          titulo: t.titulo,
          area: area.nome,
          autores,
          orientador: ORIENTADORES.find((o) => o.id === responsavel.orientador_id).nome,
          resumo: t.resumo,
          edicao: EDICOES.find((e) => e.id === t.edicao_id).nome,
        });
        registros.push({
          ...pdf,
          trabalho_id: t.id,
          tipo: 'documento',
          nome_original: 'poster.pdf',
          legenda: 'Pôster do trabalho',
          texto_alternativo: null,
          ordem: 1,
        });
      }
    }

    await queryInterface.bulkInsert(
      'arquivos',
      registros.map((r) => ({ ...r, created_at: agora, updated_at: agora })),
    );
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('arquivos', null, {});
    await Promise.all(
      TRABALHOS.map((t) =>
        fs.rm(path.join(env.upload.dir, PASTA(t.id)), { recursive: true, force: true, maxRetries: 3 }),
      ),
    );
  },
};
