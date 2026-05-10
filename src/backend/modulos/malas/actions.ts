'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import { auth } from '@backend/lib/auth'
import { db } from '@backend/lib/banco/cliente'
import {
  malas,
  malaItens,
  demonstracoes,
  RESULTADO_DEMO,
} from '@schema/malas'
import { pecas } from '@schema/pecas'

async function exigirAdmin() {
  const session = await auth()
  if (!session?.user) throw new Error('Não autenticado')
}

const novaMalaSchema = z.object({
  clienteId: z.string().min(1, 'Selecione a cliente'),
  titulo: z.string().max(200).optional().nullable(),
  dataPrevista: z.string().optional().nullable(),
  observacoes: z.string().max(2000).optional().nullable(),
  pecaIds: z.array(z.string()).min(1, 'Selecione ao menos uma peça'),
})

function dataParaDate(s: string | null | undefined): Date | null {
  if (!s) return null
  const d = new Date(s)
  return isNaN(d.getTime()) ? null : d
}

export async function criarMala(formData: FormData) {
  await exigirAdmin()

  const pecaIds = formData.getAll('pecaIds').map(String).filter(Boolean)
  const dados = novaMalaSchema.parse({
    clienteId: String(formData.get('clienteId') ?? ''),
    titulo: (formData.get('titulo') as string) || null,
    dataPrevista: (formData.get('dataPrevista') as string) || null,
    observacoes: (formData.get('observacoes') as string) || null,
    pecaIds,
  })

  // Cria a mala
  await db.insert(malas).values({
    clienteId: dados.clienteId,
    titulo: dados.titulo || null,
    dataPrevista: dataParaDate(dados.dataPrevista),
    observacoes: dados.observacoes || null,
    status: 'planejada',
  })

  // Recupera id da mala recém-criada (mais recente da cliente)
  const [criada] = await db
    .select({ id: malas.id })
    .from(malas)
    .where(eq(malas.clienteId, dados.clienteId))
    .orderBy(malas.criadoEm)
    .limit(1)
  // pegamos a primeira mas precisamos da MAIS RECENTE — refaz com ordenação correta
  const todas = await db
    .select({ id: malas.id, criadoEm: malas.criadoEm })
    .from(malas)
    .where(eq(malas.clienteId, dados.clienteId))

  const ordenada = todas.sort(
    (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime(),
  )
  const malaId = ordenada[0]?.id ?? criada?.id

  if (!malaId) throw new Error('Erro ao criar mala')

  // Insere os itens
  await db.insert(malaItens).values(
    dados.pecaIds.map((pecaId, idx) => ({
      malaId,
      pecaId,
      ordem: idx,
    })),
  )

  revalidatePath('/admin/malas')
  revalidatePath('/admin/dashboard')
  redirect(`/admin/malas/${malaId}`)
}

export async function adicionarPecaNaMala(
  malaId: string,
  pecaId: string,
) {
  await exigirAdmin()

  // Não duplica
  const existe = await db
    .select({ id: malaItens.id })
    .from(malaItens)
    .where(and(eq(malaItens.malaId, malaId), eq(malaItens.pecaId, pecaId)))
    .limit(1)
  if (existe.length > 0) return

  // Próxima ordem
  const linhas = await db
    .select({ ordem: malaItens.ordem })
    .from(malaItens)
    .where(eq(malaItens.malaId, malaId))
  const proxima = linhas.reduce(
    (max, l) => (l.ordem >= max ? l.ordem + 1 : max),
    0,
  )

  await db.insert(malaItens).values({ malaId, pecaId, ordem: proxima })
  revalidatePath(`/admin/malas/${malaId}`)
}

export async function removerPecaDaMala(itemId: string, malaId: string) {
  await exigirAdmin()
  await db.delete(malaItens).where(eq(malaItens.id, itemId))
  revalidatePath(`/admin/malas/${malaId}`)
}

export async function iniciarVisita(malaId: string) {
  await exigirAdmin()

  const [mala] = await db
    .select()
    .from(malas)
    .where(eq(malas.id, malaId))
    .limit(1)
  if (!mala) throw new Error('Mala não encontrada')
  if (mala.status !== 'planejada') {
    throw new Error('Apenas malas planejadas podem ser iniciadas')
  }

  // Marca peças como em_demonstracao
  const itens = await db
    .select({ pecaId: malaItens.pecaId })
    .from(malaItens)
    .where(eq(malaItens.malaId, malaId))

  if (itens.length > 0) {
    await db
      .update(pecas)
      .set({ status: 'em_demonstracao' })
      .where(
        inArray(
          pecas.id,
          itens.map((i) => i.pecaId),
        ),
      )
  }

  await db
    .update(malas)
    .set({ status: 'em_curso', iniciadaEm: new Date() })
    .where(eq(malas.id, malaId))

  revalidatePath(`/admin/malas/${malaId}`)
  revalidatePath('/admin/malas')
  revalidatePath('/admin/dashboard')
  revalidatePath('/vitrine')
  revalidatePath('/')
}

const registroSchema = z.object({
  pecaId: z.string().min(1),
  resultado: z.enum(RESULTADO_DEMO),
  observacao: z.string().max(1000).optional().nullable(),
})

/** Registra (ou atualiza) o resultado da demonstração de uma peça */
export async function registrarDemonstracao(
  malaId: string,
  formData: FormData,
) {
  await exigirAdmin()

  const dados = registroSchema.parse({
    pecaId: String(formData.get('pecaId') ?? ''),
    resultado: String(formData.get('resultado') ?? ''),
    observacao: (formData.get('observacao') as string) || null,
  })

  // Verifica se já existe (UNIQUE em mala_id + peca_id)
  const [existente] = await db
    .select()
    .from(demonstracoes)
    .where(
      and(
        eq(demonstracoes.malaId, malaId),
        eq(demonstracoes.pecaId, dados.pecaId),
      ),
    )
    .limit(1)

  if (existente) {
    await db
      .update(demonstracoes)
      .set({
        resultado: dados.resultado,
        observacao: dados.observacao,
        registradoEm: new Date(),
      })
      .where(eq(demonstracoes.id, existente.id))
  } else {
    await db.insert(demonstracoes).values({
      malaId,
      pecaId: dados.pecaId,
      resultado: dados.resultado,
      observacao: dados.observacao,
    })
  }

  revalidatePath(`/admin/malas/${malaId}`)
}

export async function concluirVisita(malaId: string) {
  await exigirAdmin()

  const [mala] = await db
    .select()
    .from(malas)
    .where(eq(malas.id, malaId))
    .limit(1)
  if (!mala) throw new Error('Mala não encontrada')
  if (mala.status !== 'em_curso') {
    throw new Error('Apenas malas em curso podem ser concluídas')
  }

  // Para cada item, decide o destino da peça
  const itens = await db
    .select()
    .from(malaItens)
    .where(eq(malaItens.malaId, malaId))

  const demos = await db
    .select()
    .from(demonstracoes)
    .where(eq(demonstracoes.malaId, malaId))

  const demoPorPeca = new Map(demos.map((d) => [d.pecaId, d]))

  for (const item of itens) {
    const demo = demoPorPeca.get(item.pecaId)
    const resultado = demo?.resultado ?? 'devolvida' // sem registro = volta

    if (resultado === 'vendida') {
      // Atualiza estoque: decrementa qtd, se zerar muda status
      const [pecaAtual] = await db
        .select({ qtd: pecas.qtdDisponivel })
        .from(pecas)
        .where(eq(pecas.id, item.pecaId))
        .limit(1)
      const novaQtd = Math.max(0, (pecaAtual?.qtd ?? 1) - 1)
      await db
        .update(pecas)
        .set({
          qtdDisponivel: novaQtd,
          status: novaQtd === 0 ? 'vendido' : 'disponivel',
        })
        .where(eq(pecas.id, item.pecaId))

      // Garante registro de demonstração mesmo que não tenha sido marcado explicitamente
      if (!demo) {
        await db.insert(demonstracoes).values({
          malaId,
          pecaId: item.pecaId,
          resultado: 'vendida',
        })
      }
    } else {
      // Não vendida: peça volta para disponível
      await db
        .update(pecas)
        .set({ status: 'disponivel' })
        .where(eq(pecas.id, item.pecaId))

      // Cria demonstração 'devolvida' para itens sem registro
      if (!demo) {
        await db.insert(demonstracoes).values({
          malaId,
          pecaId: item.pecaId,
          resultado: 'devolvida',
        })
      }
    }
  }

  await db
    .update(malas)
    .set({ status: 'concluida', concluidaEm: new Date() })
    .where(eq(malas.id, malaId))

  revalidatePath(`/admin/malas/${malaId}`)
  revalidatePath('/admin/malas')
  revalidatePath('/admin/visitas')
  revalidatePath('/admin/dashboard')
  revalidatePath('/vitrine')
  revalidatePath('/')
  revalidatePath(`/admin/clientes/${mala.clienteId}`)
}

export async function cancelarMala(malaId: string) {
  await exigirAdmin()

  const [mala] = await db
    .select()
    .from(malas)
    .where(eq(malas.id, malaId))
    .limit(1)
  if (!mala) return
  if (mala.status === 'concluida') {
    throw new Error('Mala já concluída — não pode ser cancelada')
  }

  // Se estava em curso, libera as peças
  if (mala.status === 'em_curso') {
    const itens = await db
      .select({ pecaId: malaItens.pecaId })
      .from(malaItens)
      .where(eq(malaItens.malaId, malaId))
    if (itens.length > 0) {
      await db
        .update(pecas)
        .set({ status: 'disponivel' })
        .where(
          inArray(
            pecas.id,
            itens.map((i) => i.pecaId),
          ),
        )
    }
  }

  await db
    .update(malas)
    .set({ status: 'cancelada' })
    .where(eq(malas.id, malaId))

  revalidatePath(`/admin/malas/${malaId}`)
  revalidatePath('/admin/malas')
  revalidatePath('/admin/dashboard')
  revalidatePath('/vitrine')
}

export async function deletarMala(malaId: string) {
  await exigirAdmin()
  // Hard delete — cascade nos itens/demos. Soft poderia ser feito depois.
  const [mala] = await db
    .select({ status: malas.status })
    .from(malas)
    .where(eq(malas.id, malaId))
    .limit(1)
  if (!mala) return
  if (mala.status === 'em_curso') {
    throw new Error('Cancele a mala antes de remover')
  }
  await db.delete(malas).where(eq(malas.id, malaId))
  revalidatePath('/admin/malas')
  revalidatePath('/admin/dashboard')
}
