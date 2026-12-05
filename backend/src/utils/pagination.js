/** Lê ?page e ?limit com limites seguros e devolve offset/limit para o Sequelize. */
export function parsePagination(query, { defaultLimit = 12, maxLimit = 48 } = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, offset: (page - 1) * limit };
}

// Metadados de paginação devolvidos junto com as listas.
export function paginationMeta(total, { page, limit }) {
  return {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
