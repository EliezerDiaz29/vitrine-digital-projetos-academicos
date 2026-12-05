import { afterAll } from 'vitest';
import { sequelize } from '../src/models/index.js';

// Cada arquivo de teste abre sua própria conexão; fecha ao terminar.
afterAll(async () => {
  await sequelize.close();
});
