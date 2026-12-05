import { param } from 'express-validator';

export const idParam = [param('id').isInt({ min: 1 }).withMessage('Identificador inválido.').toInt()];
