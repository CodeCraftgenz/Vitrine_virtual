import {
  mysqlTable,
  varchar,
  text,
  int,
  boolean,
  mysqlEnum,
  timestamp,
} from 'drizzle-orm/mysql-core'
import { relations } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { categorias } from './categorias'
import { marcas } from './marcas'

export const STATUS_PECA = [
  'disponivel',
  'reservado',
  'em_demonstracao',
  'vendido',
] as const

export type StatusPeca = (typeof STATUS_PECA)[number]

export const pecas = mysqlTable('pecas', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  nome: varchar('nome', { length: 150 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  categoriaId: varchar('categoria_id', { length: 32 }).references(
    () => categorias.id,
  ),
  marcaId: varchar('marca_id', { length: 32 }).references(() => marcas.id),
  tamanho: varchar('tamanho', { length: 20 }).notNull(),
  cor: varchar('cor', { length: 60 }),
  tecido: varchar('tecido', { length: 100 }),
  colecao: varchar('colecao', { length: 80 }),
  descricao: text('descricao'),
  emDestaque: boolean('em_destaque').notNull().default(false),
  status: mysqlEnum('status', STATUS_PECA).notNull().default('disponivel'),
  qtdDisponivel: int('qtd_disponivel').notNull().default(1),
  criadoEm: timestamp('criado_em').notNull().defaultNow(),
  atualizadoEm: timestamp('atualizado_em').notNull().defaultNow().onUpdateNow(),
  deletedAt: timestamp('deleted_at'),
})

export const pecaFotos = mysqlTable('peca_fotos', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  pecaId: varchar('peca_id', { length: 32 })
    .notNull()
    .references(() => pecas.id, { onDelete: 'cascade' }),
  url: varchar('url', { length: 500 }).notNull(),
  ordem: int('ordem').notNull().default(0),
  criadoEm: timestamp('criado_em').notNull().defaultNow(),
})

// Relations para queries com joins
export const pecasRelations = relations(pecas, ({ one, many }) => ({
  categoria: one(categorias, {
    fields: [pecas.categoriaId],
    references: [categorias.id],
  }),
  marca: one(marcas, {
    fields: [pecas.marcaId],
    references: [marcas.id],
  }),
  fotos: many(pecaFotos),
}))

export const pecaFotosRelations = relations(pecaFotos, ({ one }) => ({
  peca: one(pecas, {
    fields: [pecaFotos.pecaId],
    references: [pecas.id],
  }),
}))

export type Peca = typeof pecas.$inferSelect
export type NovaPeca = typeof pecas.$inferInsert
export type PecaFoto = typeof pecaFotos.$inferSelect
export type NovaPecaFoto = typeof pecaFotos.$inferInsert
