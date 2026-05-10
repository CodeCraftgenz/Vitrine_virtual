'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import slugify from 'slugify'
import { auth } from '@backend/lib/auth'
import { db } from '@backend/lib/banco/cliente'
import { categorias } from '@schema/categorias'

const categoriaSchema = z.object({
  nome: z.string().min(2).max(80),
  ordem: z.coerce.number().int().min(0).max(999).default(0),
  ativa: z.coerce.boolean().default(true),
})

const slug = (s: string) =>
  slugify(s, { lower: true, strict: true, locale: 'pt' })

async function exigirAdmin() {
  const session = await auth()
  if (!session?.user) throw new Error('Não autenticado')
}

export async function criarCategoria(formData: FormData) {
  await exigirAdmin()
  const dados = categoriaSchema.parse({
    nome: String(formData.get('nome') ?? '').trim(),
    ordem: formData.get('ordem') ?? 0,
    ativa: formData.get('ativa') === 'on',
  })

  await db.insert(categorias).values({
    nome: dados.nome,
    slug: slug(dados.nome),
    ordem: dados.ordem,
    ativa: dados.ativa,
  })

  revalidatePath('/admin/categorias')
  revalidatePath('/vitrine')
}

export async function atualizarCategoria(id: string, formData: FormData) {
  await exigirAdmin()
  const dados = categoriaSchema.parse({
    nome: String(formData.get('nome') ?? '').trim(),
    ordem: formData.get('ordem') ?? 0,
    ativa: formData.get('ativa') === 'on',
  })

  await db
    .update(categorias)
    .set({
      nome: dados.nome,
      slug: slug(dados.nome),
      ordem: dados.ordem,
      ativa: dados.ativa,
    })
    .where(eq(categorias.id, id))

  revalidatePath('/admin/categorias')
  revalidatePath('/vitrine')
}

export async function deletarCategoria(id: string) {
  await exigirAdmin()
  await db.delete(categorias).where(eq(categorias.id, id))
  revalidatePath('/admin/categorias')
  revalidatePath('/vitrine')
}
