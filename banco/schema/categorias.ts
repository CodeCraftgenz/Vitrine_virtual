import {
  mysqlTable,
  varchar,
  int,
  boolean,
  timestamp,
} from 'drizzle-orm/mysql-core'
import { nanoid } from 'nanoid'

export const categorias = mysqlTable('categorias', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  nome: varchar('nome', { length: 80 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  ordem: int('ordem').notNull().default(0),
  ativa: boolean('ativa').notNull().default(true),
  criadoEm: timestamp('criado_em').notNull().defaultNow(),
})

export type Categoria = typeof categorias.$inferSelect
export type NovaCategoria = typeof categorias.$inferInsert
