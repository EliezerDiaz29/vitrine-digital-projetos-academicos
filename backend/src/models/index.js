/** Inicializa todos os models e seus relacionamentos. */
import sequelize from '../config/sequelize.js';
import Usuario from './Usuario.js';
import Edicao from './Edicao.js';
import Area from './Area.js';
import Subarea from './Subarea.js';
import Instituicao from './Instituicao.js';
import Curso from './Curso.js';
import Autor from './Autor.js';
import Orientador from './Orientador.js';
import PalavraChave from './PalavraChave.js';
import Trabalho from './Trabalho.js';
import TrabalhoAutor from './TrabalhoAutor.js';
import TrabalhoOrientador from './TrabalhoOrientador.js';
import TrabalhoPalavra from './TrabalhoPalavra.js';
import Arquivo from './Arquivo.js';
import Link from './Link.js';
import Contato from './Contato.js';

// Lista completa de models.
const models = {
  Usuario,
  Edicao,
  Area,
  Subarea,
  Instituicao,
  Curso,
  Autor,
  Orientador,
  PalavraChave,
  Trabalho,
  TrabalhoAutor,
  TrabalhoOrientador,
  TrabalhoPalavra,
  Arquivo,
  Link,
  Contato,
};

// Primeiro define todos; só depois cria as associações.
Object.values(models).forEach((model) => model.init(sequelize));
Object.values(models).forEach((model) => model.associate?.(models));

// Exportação nomeada para uso nos serviços e controllers.
export {
  sequelize,
  Usuario,
  Edicao,
  Area,
  Subarea,
  Instituicao,
  Curso,
  Autor,
  Orientador,
  PalavraChave,
  Trabalho,
  TrabalhoAutor,
  TrabalhoOrientador,
  TrabalhoPalavra,
  Arquivo,
  Link,
  Contato,
};

export default models;
