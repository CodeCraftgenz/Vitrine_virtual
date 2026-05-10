import { asc, eq } from 'drizzle-orm'
import { db } from '@backend/lib/banco/cliente'
import { marcas } from '@schema/marcas'

export async function listarMarcas(apenasAtivas = false) {
  const result = apenasAtivas
    ? await db
        .select()
        .from(marcas)
        .where(eq(marcas.ativa, true))
        .orderBy(asc(marcas.nome))
    : await db.select().from(marcas).orderBy(asc(marcas.nome))
  return result
}

export async function buscarMarcaPorId(id: string) {
  const [m] = await db.select().from(marcas).where(eq(marcas.id, id))
  return m ?? null
}
