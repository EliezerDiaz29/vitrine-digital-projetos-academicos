/** Validações compartilhadas. */
import { param } from 'express-validator';

// Todo id de URL deve ser um inteiro positivo.
export const idParam = [param('id').isInt({ min: 1 }).withMessage('Identificador inválido.').toInt()];
