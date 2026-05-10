'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import slugify from 'slugify'
import { auth } from '@backend/lib/auth'
import { db } from '@backend/lib/banco/cliente'
import { marcas } from '@schema/marcas'

const marcaSchema = z.object({
  nome: z.string().min(2).max(80),
  ativa: z.coerce.boolean().default(true),
})

const slug = (s: string) =>
  slugify(s, { lower: true, strict: true, locale: 'pt' })

async function exigirAdmin() {
  const session = await auth()
  if (!session?.user) throw new Error('Não autenticado')
}

export async function criarMarca(formData: FormData) {
  await exigirAdmin()
  const dados = marcaSchema.parse({
    nome: String(formData.get('nome') ?? '').trim(),
    ativa: formData.get('ativa') === 'on',
  })

  await db.insert(marcas).values({
    nome: dados.nome,
    slug: slug(dados.nome),
    ativa: dados.ativa,
  })

  revalidatePath('/admin/marcas')
  revalidatePath('/vitrine')
}

export async function atualizarMarca(id: string, formData: FormData) {
  await exigirAdmin()
  const dados = marcaSchema.parse({
    nome: String(formData.get('nome') ?? '').trim(),
    ativa: formData.get('ativa') === 'on',
  })

  await db
    .update(marcas)
    .set({ nome: dados.nome, slug: slug(dados.nome), ativa: dados.ativa })
    .where(eq(marcas.id, id))

  revalidatePath('/admin/marcas')
  revalidatePath('/vitrine')
}

export async function deletarMarca(id: string) {
  await exigirAdmin()
  await db.delete(marcas).where(eq(marcas.id, id))
  revalidatePath('/admin/marcas')
  revalidatePath('/vitrine')
}
