import { asc, eq } from 'drizzle-orm'
import { db } from '@backend/lib/banco/cliente'
import { categorias } from '@schema/categorias'

export async function listarCategorias(apenasAtivas = false) {
  const result = apenasAtivas
    ? await db
        .select()
        .from(categorias)
        .where(eq(categorias.ativa, true))
        .orderBy(asc(categorias.ordem), asc(categorias.nome))
    : await db
        .select()
        .from(categorias)
        .orderBy(asc(categorias.ordem), asc(categorias.nome))
  return result
}

export async function buscarCategoriaPorId(id: string) {
  const [c] = await db.select().from(categorias).where(eq(categorias.id, id))
  return c ?? null
}
