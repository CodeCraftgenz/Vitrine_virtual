import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import * as schema from '../../../../banco/schema'

declare global {
  // eslint-disable-next-line no-var
  var __vitrinecraft_pool: mysql.Pool | undefined
}

const pool =
  global.__vitrinecraft_pool ??
  mysql.createPool({
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: Number(process.env.MYSQL_PORT ?? 3310),
    user: process.env.MYSQL_USER ?? 'vitrinecraft',
    password: process.env.MYSQL_PASSWORD ?? 'vitrinecraft_dev',
    database: process.env.MYSQL_DATABASE ?? 'vitrinecraft_dev',
    connectionLimit: 10,
    namedPlaceholders: true,
  })

if (process.env.NODE_ENV !== 'production') {
  global.__vitrinecraft_pool = pool
}

export const db = drizzle(pool, { schema, mode: 'default' })
export { schema }
