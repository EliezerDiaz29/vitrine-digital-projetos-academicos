import { Usuario } from '../models/index.js';
import crudFactory from './crudFactory.js';
import AppError from '../utils/AppError.js';

/** Gerenciamento de usuários - exclusivo de administradores. */
// Senha vazia na edição significa manter a atual.
export default crudFactory(Usuario, {
  label: 'Usuário',
  fields: ['nome', 'email', 'senha', 'papel', 'ativo'],
  searchFields: ['nome', 'email'],
  async prepare(dados, { registro, req }) {
    if (!dados.senha) delete dados.senha;
    // Impede que o administrador remova o próprio acesso por engano.
    if (registro && registro.id === req.usuario.id) {
      if (dados.ativo === false) throw AppError.unprocessable('Você não pode desativar o seu próprio usuário.');
      if (dados.papel && dados.papel !== 'admin') {
        throw AppError.unprocessable('Você não pode remover o seu próprio perfil de administrador.');
      }
    }
    return dados;
  },
  // Protege a própria conta e o último administrador.
  async beforeDestroy(registro, { req }) {
    if (registro.id === req.usuario.id) throw AppError.unprocessable('Você não pode excluir o seu próprio usuário.');
    if (registro.papel === 'admin' && (await Usuario.count({ where: { papel: 'admin' } })) <= 1) {
      throw AppError.unprocessable('É necessário manter ao menos um administrador.');
    }
  },
});
