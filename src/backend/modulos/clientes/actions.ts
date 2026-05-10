'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { auth } from '@backend/lib/auth'
import { db } from '@backend/lib/banco/cliente'
import {
  clientes,
  preferenciasCliente,
  FREQUENCIA_COMPRA,
} from '@schema/clientes'

async function exigirAdmin() {
  const session = await auth()
  if (!session?.user) throw new Error('Não autenticado')
}

const clienteSchema = z.object({
  nome: z.string().min(2, 'Nome muito curto').max(150),
  telefone: z.string().min(8, 'Telefone inválido').max(30),
  whatsapp: z.string().max(30).optional().nullable(),
  email: z
    .string()
    .email('E-mail inválido')
    .max(191)
    .optional()
    .nullable()
    .or(z.literal('')),
  aniversario: z.string().optional().nullable().or(z.literal('')),
  endereco: z.string().max(500).optional().nullable(),
  bairro: z.string().max(100).optional().nullable(),
  cidade: z.string().max(100).optional().nullable(),
  estado: z.string().max(2).optional().nullable(),
  observacoes: z.string().max(2000).optional().nullable(),
  ativa: z.coerce.boolean().default(true),
})

const preferenciasSchema = z.object({
  tamanhoSuperior: z.string().max(20).optional().nullable(),
  tamanhoInferior: z.string().max(20).optional().nullable(),
  numeracaoCalcado: z.string().max(10).optional().nullable(),
  coresPreferidas: z.string().max(500).optional().nullable(),
  coresRejeitadas: z.string().max(500).optional().nullable(),
  estilos: z.string().max(500).optional().nullable(),
  marcasFavoritas: z.string().max(500).optional().nullable(),
  frequenciaCompra: z.enum(FREQUENCIA_COMPRA).default('desconhecida'),
  notasComerciais: z.string().max(2000).optional().nullable(),
})

function leClienteDoForm(formData: FormData) {
  const dados = {
    nome: String(formData.get('nome') ?? '').trim(),
    telefone: String(formData.get('telefone') ?? '').trim(),
    whatsapp: (formData.get('whatsapp') as string) || null,
    email: (formData.get('email') as string) || null,
    aniversario: (formData.get('aniversario') as string) || null,
    endereco: (formData.get('endereco') as string) || null,
    bairro: (formData.get('bairro') as string) || null,
    cidade: (formData.get('cidade') as string) || null,
    estado: ((formData.get('estado') as string) || '').toUpperCase() || null,
    observacoes: (formData.get('observacoes') as string) || null,
    ativa: formData.get('ativa') === 'on',
  }
  return clienteSchema.parse(dados)
}

function lePreferenciasDoForm(formData: FormData) {
  const dados = {
    tamanhoSuperior: (formData.get('tamanhoSuperior') as string) || null,
    tamanhoInferior: (formData.get('tamanhoInferior') as string) || null,
    numeracaoCalcado: (formData.get('numeracaoCalcado') as string) || null,
    coresPreferidas: (formData.get('coresPreferidas') as string) || null,
    coresRejeitadas: (formData.get('coresRejeitadas') as string) || null,
    estilos: (formData.get('estilos') as string) || null,
    marcasFavoritas: (formData.get('marcasFavoritas') as string) || null,
    frequenciaCompra:
      (formData.get('frequenciaCompra') as string) || 'desconhecida',
    notasComerciais: (formData.get('notasComerciais') as string) || null,
  }
  return preferenciasSchema.parse(dados)
}

function aniversarioParaDate(valor: string | null | undefined): Date | null {
  if (!valor || valor === '') return null
  const d = new Date(valor)
  return isNaN(d.getTime()) ? null : d
}

export async function criarCliente(formData: FormData) {
  await exigirAdmin()
  const dados = leClienteDoForm(formData)
  const prefs = lePreferenciasDoForm(formData)

  await db.insert(clientes).values({
    nome: dados.nome,
    telefone: dados.telefone,
    whatsapp: dados.whatsapp || null,
    email: dados.email || null,
    aniversario: aniversarioParaDate(dados.aniversario),
    endereco: dados.endereco || null,
    bairro: dados.bairro || null,
    cidade: dados.cidade || null,
    estado: dados.estado || null,
    observacoes: dados.observacoes || null,
    ativa: dados.ativa,
  })

  // Recupera o id usando telefone (assumindo unicidade prática)
  const [novo] = await db
    .select({ id: clientes.id })
    .from(clientes)
    .where(eq(clientes.telefone, dados.telefone))
    .orderBy(clientes.criadoEm)
    .limit(1)

  if (novo) {
    await db.insert(preferenciasCliente).values({
      clienteId: novo.id,
      ...prefs,
    })
  }

  revalidatePath('/admin/clientes')
  revalidatePath('/admin/dashboard')
  redirect('/admin/clientes')
}

export async function atualizarCliente(id: string, formData: FormData) {
  await exigirAdmin()
  const dados = leClienteDoForm(formData)
  const prefs = lePreferenciasDoForm(formData)

  await db
    .update(clientes)
    .set({
      nome: dados.nome,
      telefone: dados.telefone,
      whatsapp: dados.whatsapp || null,
      email: dados.email || null,
      aniversario: aniversarioParaDate(dados.aniversario),
      endereco: dados.endereco || null,
      bairro: dados.bairro || null,
      cidade: dados.cidade || null,
      estado: dados.estado || null,
      observacoes: dados.observacoes || null,
      ativa: dados.ativa,
    })
    .where(eq(clientes.id, id))

  // Upsert manual das preferências
  const [existente] = await db
    .select({ id: preferenciasCliente.id })
    .from(preferenciasCliente)
    .where(eq(preferenciasCliente.clienteId, id))
    .limit(1)

  if (existente) {
    await db
      .update(preferenciasCliente)
      .set(prefs)
      .where(eq(preferenciasCliente.clienteId, id))
  } else {
    await db.insert(preferenciasCliente).values({
      clienteId: id,
      ...prefs,
    })
  }

  revalidatePath('/admin/clientes')
  revalidatePath(`/admin/clientes/${id}`)
  redirect(`/admin/clientes/${id}`)
}

export async function deletarCliente(id: string) {
  await exigirAdmin()
  await db
    .update(clientes)
    .set({ deletedAt: new Date() })
    .where(eq(clientes.id, id))

  revalidatePath('/admin/clientes')
  revalidatePath('/admin/dashboard')
}
