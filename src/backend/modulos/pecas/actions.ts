'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { and, eq } from 'drizzle-orm'
import slugify from 'slugify'
import { z } from 'zod'
import { auth } from '@backend/lib/auth'
import { db } from '@backend/lib/banco/cliente'
import { pecas, pecaFotos, STATUS_PECA } from '@schema/pecas'
import { salvarFotoOtimizada, apagarFoto } from '../uploads/storage'

const pecaSchema = z.object({
  nome: z.string().min(2, 'Nome muito curto').max(150),
  categoriaId: z.string().min(1, 'Selecione a categoria'),
  marcaId: z.string().min(1, 'Selecione a marca'),
  tamanho: z.string().min(1, 'Informe o tamanho').max(20),
  cor: z.string().max(60).optional().nullable(),
  tecido: z.string().max(100).optional().nullable(),
  colecao: z.string().max(80).optional().nullable(),
  descricao: z.string().max(2000).optional().nullable(),
  status: z.enum(STATUS_PECA),
  qtdDisponivel: z.coerce.number().int().min(0).max(999),
  emDestaque: z.coerce.boolean().optional().default(false),
})

const slug = (s: string) =>
  slugify(s, { lower: true, strict: true, locale: 'pt' })

async function exigirAdmin() {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Não autenticado')
  }
  return session.user
}

function leDoForm(formData: FormData) {
  const dados = {
    nome: String(formData.get('nome') ?? '').trim(),
    categoriaId: String(formData.get('categoriaId') ?? ''),
    marcaId: String(formData.get('marcaId') ?? ''),
    tamanho: String(formData.get('tamanho') ?? '').trim(),
    cor: (formData.get('cor') as string) || null,
    tecido: (formData.get('tecido') as string) || null,
    colecao: (formData.get('colecao') as string) || null,
    descricao: (formData.get('descricao') as string) || null,
    status: String(formData.get('status') ?? 'disponivel'),
    qtdDisponivel: formData.get('qtdDisponivel') ?? 1,
    emDestaque: formData.get('emDestaque') === 'on',
  }
  return pecaSchema.parse(dados)
}

async function gerarSlugUnico(nome: string, ignorarId?: string) {
  const base = slug(nome)
  let candidato = base
  let n = 2
  // Loop curto: tenta base, base-2, base-3...
  while (true) {
    const existente = await db
      .select({ id: pecas.id })
      .from(pecas)
      .where(eq(pecas.slug, candidato))
      .limit(1)

    if (existente.length === 0) return candidato
    if (ignorarId && existente[0].id === ignorarId) return candidato
    candidato = `${base}-${n++}`
    if (n > 50) throw new Error('Não foi possível gerar slug único')
  }
}

async function processarFotos(formData: FormData, pecaId: string, ordemBase = 0) {
  const arquivos = formData.getAll('fotos').filter((v): v is File => {
    return v instanceof File && v.size > 0
  })

  let ordem = ordemBase
  for (const arquivo of arquivos) {
    const url = await salvarFotoOtimizada(arquivo)
    await db.insert(pecaFotos).values({
      pecaId,
      url,
      ordem,
    })
    ordem++
  }
  return arquivos.length
}

export async function criarPeca(formData: FormData) {
  await exigirAdmin()
  const dados = leDoForm(formData)
  const pecaSlug = await gerarSlugUnico(dados.nome)

  await db.insert(pecas).values({
    nome: dados.nome,
    slug: pecaSlug,
    categoriaId: dados.categoriaId,
    marcaId: dados.marcaId,
    tamanho: dados.tamanho,
    cor: dados.cor,
    tecido: dados.tecido,
    colecao: dados.colecao,
    descricao: dados.descricao,
    status: dados.status,
    qtdDisponivel: dados.qtdDisponivel,
    emDestaque: dados.emDestaque ?? false,
  })

  const [criada] = await db
    .select({ id: pecas.id })
    .from(pecas)
    .where(eq(pecas.slug, pecaSlug))
    .limit(1)

  await processarFotos(formData, criada.id)

  revalidatePath('/admin/pecas')
  revalidatePath('/vitrine')
  revalidatePath('/')
  redirect('/admin/pecas')
}

export async function atualizarPeca(id: string, formData: FormData) {
  await exigirAdmin()
  const dados = leDoForm(formData)

  const [atual] = await db.select().from(pecas).where(eq(pecas.id, id)).limit(1)
  if (!atual) throw new Error('Peça não encontrada')

  const novoSlug =
    atual.nome === dados.nome
      ? atual.slug
      : await gerarSlugUnico(dados.nome, id)

  await db
    .update(pecas)
    .set({
      nome: dados.nome,
      slug: novoSlug,
      categoriaId: dados.categoriaId,
      marcaId: dados.marcaId,
      tamanho: dados.tamanho,
      cor: dados.cor,
      tecido: dados.tecido,
      colecao: dados.colecao,
      descricao: dados.descricao,
      status: dados.status,
      qtdDisponivel: dados.qtdDisponivel,
      emDestaque: dados.emDestaque ?? false,
    })
    .where(eq(pecas.id, id))

  // Adiciona novas fotos (não substitui — usa a action removerFoto para apagar)
  const fotosExistentes = await db
    .select({ ordem: pecaFotos.ordem })
    .from(pecaFotos)
    .where(eq(pecaFotos.pecaId, id))
  const proximaOrdem = fotosExistentes.reduce(
    (max, f) => (f.ordem >= max ? f.ordem + 1 : max),
    0,
  )
  await processarFotos(formData, id, proximaOrdem)

  revalidatePath('/admin/pecas')
  revalidatePath(`/admin/pecas/${id}/editar`)
  revalidatePath('/vitrine')
  revalidatePath(`/peca/${novoSlug}`)
  revalidatePath('/')
  redirect('/admin/pecas')
}

export async function removerFotoPeca(fotoId: string, pecaId: string) {
  await exigirAdmin()
  const [foto] = await db
    .select()
    .from(pecaFotos)
    .where(and(eq(pecaFotos.id, fotoId), eq(pecaFotos.pecaId, pecaId)))
    .limit(1)
  if (!foto) return

  await apagarFoto(foto.url)
  await db.delete(pecaFotos).where(eq(pecaFotos.id, fotoId))

  revalidatePath(`/admin/pecas/${pecaId}/editar`)
  revalidatePath('/vitrine')
}

export async function deletarPeca(id: string) {
  await exigirAdmin()
  // Soft delete
  await db
    .update(pecas)
    .set({ deletedAt: new Date() })
    .where(eq(pecas.id, id))

  revalidatePath('/admin/pecas')
  revalidatePath('/vitrine')
  revalidatePath('/')
}

export async function alternarDestaque(id: string, novoValor: boolean) {
  await exigirAdmin()
  await db
    .update(pecas)
    .set({ emDestaque: novoValor })
    .where(eq(pecas.id, id))

  revalidatePath('/admin/pecas')
  revalidatePath('/vitrine')
  revalidatePath('/')
}
