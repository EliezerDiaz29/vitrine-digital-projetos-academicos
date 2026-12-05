import { Usuario } from '../models/index.js';
import AppError from '../utils/AppError.js';
import { gerarToken } from '../utils/jwt.js';

const CREDENCIAIS_INVALIDAS = 'E-mail ou senha inválidos.';

export default {
  async login(req, res) {
    const { email, senha } = req.body;
    const usuario = await Usuario.scope('comSenha').findOne({ where: { email: email.toLowerCase() } });

    // Mesma mensagem para e-mail inexistente e senha errada (não revela usuários).
    if (!usuario || !(await usuario.verificarSenha(senha))) {
      throw AppError.unauthorized(CREDENCIAIS_INVALIDAS);
    }
    if (!usuario.ativo) {
      throw AppError.forbidden('Usuário inativo. Procure um administrador.');
    }

    await usuario.update({ ultimo_acesso: new Date() });

    return res.json({ token: gerarToken(usuario), usuario: usuario.toJSON() });
  },

  async me(req, res) {
    return res.json({ usuario: req.usuario });
  },

  async alterarSenha(req, res) {
    const usuario = await Usuario.scope('comSenha').findByPk(req.usuario.id);
    if (!(await usuario.verificarSenha(req.body.senhaAtual))) {
      throw AppError.unprocessable('Senha atual incorreta.', [
        { field: 'senhaAtual', message: 'Senha atual incorreta.' },
      ]);
    }
    usuario.senha = req.body.novaSenha;
    await usuario.save();
    return res.json({ message: 'Senha alterada com sucesso.' });
  },
};
