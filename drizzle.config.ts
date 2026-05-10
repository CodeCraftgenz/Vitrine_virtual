import type { Config } from 'drizzle-kit'
import 'dotenv/config'

export default {
  schema: './banco/schema/index.ts',
  out: './banco/migrations',
  dialect: 'mysql',
  dbCredentials: {
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: Number(process.env.MYSQL_PORT ?? 3310),
    user: process.env.MYSQL_USER ?? 'vitrinecraft',
    password: process.env.MYSQL_PASSWORD ?? 'vitrinecraft_dev',
    database: process.env.MYSQL_DATABASE ?? 'vitrinecraft_dev',
  },
  verbose: true,
  strict: true,
} satisfies Config
