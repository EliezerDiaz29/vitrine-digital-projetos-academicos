/**
 * Helpers de resposta seguindo o padrão REST da API:
 *  - coleção:   200 { data: [...], meta: {...} }
 *  - item:      200 { data: {...} }
 *  - criação:   201 { data: {...} } + cabeçalho Location
 *  - remoção:   204 (sem corpo)
 */
export const ok = (res, data, meta) => res.status(200).json(meta ? { data, meta } : { data });

export const created = (res, location, data) => res.status(201).location(location).json({ data });

export const noContent = (res) => res.status(204).end();
