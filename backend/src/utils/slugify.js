/** Converte um texto em slug: "Robótica & IA" vira "robotica-ia". */
export default function slugify(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 200);
}

/**
 * Gera um slug único consultando o model informado.
 * Se "robotica" existir, tenta "robotica-2", "robotica-3"...
 */
export async function uniqueSlug(Model, text, { ignoreId, field = 'slug' } = {}) {
  const base = slugify(text) || 'item';
  let slug = base;
  let i = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await Model.findOne({ where: { [field]: slug }, attributes: ['id'] }).then((r) => r && r.id !== ignoreId)) {
    slug = `${base}-${i}`;
    i += 1;
  }
  return slug;
}
