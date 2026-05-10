import {
  mysqlTable,
  varchar,
  boolean,
  timestamp,
} from 'drizzle-orm/mysql-core'
import { nanoid } from 'nanoid'

export const marcas = mysqlTable('marcas', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  nome: varchar('nome', { length: 80 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  ativa: boolean('ativa').notNull().default(true),
  criadoEm: timestamp('criado_em').notNull().defaultNow(),
})

export type Marca = typeof marcas.$inferSelect
export type NovaMarca = typeof marcas.$inferInsert
