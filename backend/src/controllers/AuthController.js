import { Usuario } from '../models/index.js';
import AppError from '../utils/AppError.js';
import { gerarToken } from '../utils/jwt.js';
import { ok, noContent } from '../utils/http.js';

const CREDENCIAIS_INVALIDAS = 'E-mail ou senha inválidos.';

export default {
  /** POST /sessoes — autentica e cria uma sessão (token JWT). */
  async criarSessao(req, res) {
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

    return res.status(201).json({ data: { token: gerarToken(usuario), usuario: usuario.toJSON() } });
  },

  /** GET /perfil — dados do usuário autenticado. */
  async perfil(req, res) {
    return ok(res, req.usuario);
  },

  /** PATCH /perfil/senha — altera a senha do usuário autenticado. */
  async alterarSenha(req, res) {
    const usuario = await Usuario.scope('comSenha').findByPk(req.usuario.id);
    if (!(await usuario.verificarSenha(req.body.senhaAtual))) {
      throw AppError.unprocessable('Senha atual incorreta.', [
        { field: 'senhaAtual', message: 'Senha atual incorreta.' },
      ]);
    }
    usuario.senha = req.body.novaSenha;
    await usuario.save();
    return noContent(res);
  },
};
