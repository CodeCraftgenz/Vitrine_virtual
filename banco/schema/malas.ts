import {
  mysqlTable,
  varchar,
  text,
  int,
  date,
  mysqlEnum,
  timestamp,
} from 'drizzle-orm/mysql-core'
import { relations } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { clientes } from './clientes'
import { pecas } from './pecas'

export const STATUS_MALA = [
  'planejada',
  'em_curso',
  'concluida',
  'cancelada',
] as const
export type StatusMala = (typeof STATUS_MALA)[number]

export const RESULTADO_DEMO = [
  'demonstrada',
  'aprovada',
  'recusada',
  'vendida',
  'devolvida',
  'interesse_futuro',
] as const
export type ResultadoDemo = (typeof RESULTADO_DEMO)[number]

export const malas = mysqlTable('malas', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  clienteId: varchar('cliente_id', { length: 32 })
    .notNull()
    .references(() => clientes.id),
  titulo: varchar('titulo', { length: 200 }),
  dataPrevista: date('data_prevista'),
  status: mysqlEnum('status', STATUS_MALA).notNull().default('planejada'),
  iniciadaEm: timestamp('iniciada_em'),
  concluidaEm: timestamp('concluida_em'),
  observacoes: text('observacoes'),
  criadoEm: timestamp('criado_em').notNull().defaultNow(),
  atualizadoEm: timestamp('atualizado_em').notNull().defaultNow().onUpdateNow(),
})

export const malaItens = mysqlTable('mala_itens', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  malaId: varchar('mala_id', { length: 32 })
    .notNull()
    .references(() => malas.id, { onDelete: 'cascade' }),
  pecaId: varchar('peca_id', { length: 32 })
    .notNull()
    .references(() => pecas.id),
  ordem: int('ordem').notNull().default(0),
  observacaoSelecao: text('observacao_selecao'),
  criadoEm: timestamp('criado_em').notNull().defaultNow(),
})

export const demonstracoes = mysqlTable('demonstracoes', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  malaId: varchar('mala_id', { length: 32 })
    .notNull()
    .references(() => malas.id, { onDelete: 'cascade' }),
  pecaId: varchar('peca_id', { length: 32 })
    .notNull()
    .references(() => pecas.id),
  resultado: mysqlEnum('resultado', RESULTADO_DEMO).notNull(),
  observacao: text('observacao'),
  registradoEm: timestamp('registrado_em').notNull().defaultNow(),
})

// Relations
export const malasRelations = relations(malas, ({ one, many }) => ({
  cliente: one(clientes, {
    fields: [malas.clienteId],
    references: [clientes.id],
  }),
  itens: many(malaItens),
  demonstracoes: many(demonstracoes),
}))

export const malaItensRelations = relations(malaItens, ({ one }) => ({
  mala: one(malas, { fields: [malaItens.malaId], references: [malas.id] }),
  peca: one(pecas, { fields: [malaItens.pecaId], references: [pecas.id] }),
}))

export const demonstracoesRelations = relations(demonstracoes, ({ one }) => ({
  mala: one(malas, { fields: [demonstracoes.malaId], references: [malas.id] }),
  peca: one(pecas, { fields: [demonstracoes.pecaId], references: [pecas.id] }),
}))

export type Mala = typeof malas.$inferSelect
export type NovaMala = typeof malas.$inferInsert
export type MalaItem = typeof malaItens.$inferSelect
export type NovoMalaItem = typeof malaItens.$inferInsert
export type Demonstracao = typeof demonstracoes.$inferSelect
export type NovaDemonstracao = typeof demonstracoes.$inferInsert
