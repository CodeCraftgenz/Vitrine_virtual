import {
  mysqlTable,
  varchar,
  text,
  date,
  boolean,
  mysqlEnum,
  timestamp,
} from 'drizzle-orm/mysql-core'
import { relations } from 'drizzle-orm'
import { nanoid } from 'nanoid'

export const FREQUENCIA_COMPRA = [
  'semanal',
  'quinzenal',
  'mensal',
  'esporadica',
  'desconhecida',
] as const

export type FrequenciaCompra = (typeof FREQUENCIA_COMPRA)[number]

export const clientes = mysqlTable('clientes', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  nome: varchar('nome', { length: 150 }).notNull(),
  telefone: varchar('telefone', { length: 30 }).notNull(),
  whatsapp: varchar('whatsapp', { length: 30 }),
  email: varchar('email', { length: 191 }),
  aniversario: date('aniversario'),
  endereco: text('endereco'),
  bairro: varchar('bairro', { length: 100 }),
  cidade: varchar('cidade', { length: 100 }),
  estado: varchar('estado', { length: 2 }),
  observacoes: text('observacoes'),
  ativa: boolean('ativa').notNull().default(true),
  criadoEm: timestamp('criado_em').notNull().defaultNow(),
  atualizadoEm: timestamp('atualizado_em').notNull().defaultNow().onUpdateNow(),
  deletedAt: timestamp('deleted_at'),
})

/**
 * Preferências comportamentais — 1:1 com clientes.
 * Listas (cores, marcas, estilos) são CSV simples, manipulado via componente
 * EntradaTags. Trade-off escolhido por simplicidade (v1); migrar para tabela
 * N:M se virar gargalo de query (filtros tipo "quem ama vermelho").
 */
export const preferenciasCliente = mysqlTable('preferencias_cliente', {
  id: varchar('id', { length: 32 })
    .primaryKey()
    .$defaultFn(() => nanoid(24)),
  clienteId: varchar('cliente_id', { length: 32 })
    .notNull()
    .unique()
    .references(() => clientes.id, { onDelete: 'cascade' }),
  tamanhoSuperior: varchar('tamanho_superior', { length: 20 }),
  tamanhoInferior: varchar('tamanho_inferior', { length: 20 }),
  numeracaoCalcado: varchar('numeracao_calcado', { length: 10 }),
  coresPreferidas: text('cores_preferidas'), // CSV
  coresRejeitadas: text('cores_rejeitadas'), // CSV
  estilos: text('estilos'), // CSV — "casual, esportivo, festa, romântico..."
  marcasFavoritas: text('marcas_favoritas'), // CSV — nomes livres
  frequenciaCompra: mysqlEnum('frequencia_compra', FREQUENCIA_COMPRA)
    .notNull()
    .default('desconhecida'),
  notasComerciais: text('notas_comerciais'),
  atualizadoEm: timestamp('atualizado_em').notNull().defaultNow().onUpdateNow(),
})

export const clientesRelations = relations(clientes, ({ one }) => ({
  preferencias: one(preferenciasCliente, {
    fields: [clientes.id],
    references: [preferenciasCliente.clienteId],
  }),
}))

export const preferenciasRelations = relations(
  preferenciasCliente,
  ({ one }) => ({
    cliente: one(clientes, {
      fields: [preferenciasCliente.clienteId],
      references: [clientes.id],
    }),
  }),
)

export type Cliente = typeof clientes.$inferSelect
export type NovoCliente = typeof clientes.$inferInsert
export type PreferenciaCliente = typeof preferenciasCliente.$inferSelect
export type NovaPreferenciaCliente = typeof preferenciasCliente.$inferInsert
