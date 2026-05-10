import {
  mysqlTable,
  varchar,
  mysqlEnum,
  boolean,
  timestamp,
} from 'drizzle-orm/mysql-core'
import { nanoid } from 'nanoid'

export const usuarios = mysqlTable('usuarios', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  email: varchar('email', { length: 191 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 191 }).notNull(),
  nome: varchar('nome', { length: 120 }).notNull(),
  papel: mysqlEnum('papel', ['admin', 'operador']).notNull().default('admin'),
  ativo: boolean('ativo').notNull().default(true),
  criadoEm: timestamp('criado_em').notNull().defaultNow(),
  atualizadoEm: timestamp('atualizado_em').notNull().defaultNow().onUpdateNow(),
})

export type Usuario = typeof usuarios.$inferSelect
export type NovoUsuario = typeof usuarios.$inferInsert
