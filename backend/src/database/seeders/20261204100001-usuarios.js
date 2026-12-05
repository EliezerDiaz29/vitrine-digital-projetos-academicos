import bcrypt from 'bcryptjs';
import { USUARIOS } from '../seed-data/dados.js';

/** Usuários de demonstração (senhas com hash bcrypt - RNF05). */
export default {
  // Insere os registros no banco.
  async up(queryInterface) {
    const agora = new Date();
    const registros = await Promise.all(
      USUARIOS.map(async ({ senha, ...u }) => ({
        ...u,
        ativo: u.ativo ?? true,
        senha_hash: await bcrypt.hash(senha, 10),
        created_at: agora,
        updated_at: agora,
      })),
    );
    await queryInterface.bulkInsert('usuarios', registros);
  },

  // Remove os registros inseridos por este seeder.
  async down(queryInterface) {
    await queryInterface.bulkDelete('usuarios', { id: USUARIOS.map((u) => u.id) });
  },
};
