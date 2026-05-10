/**
 * Seed inicial — cria usuário admin.
 * Uso: tsx banco/seeds/admin.ts
 *
 * Variáveis necessárias:
 *   ADMIN_EMAIL (default: admin@vitrinecraft.local)
 *   ADMIN_PASSWORD (default: vitrine123)
 *   ADMIN_NOME (default: Administradora)
 */

import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mysql from 'mysql2/promise'
import { drizzle } from 'drizzle-orm/mysql2'
import { eq } from 'drizzle-orm'
import { usuarios } from '../schema/usuarios'

async function main() {
  const email = process.env.ADMIN_EMAIL ?? 'admin@vitrinecraft.local'
  const senha = process.env.ADMIN_PASSWORD ?? 'vitrine123'
  const nome = process.env.ADMIN_NOME ?? 'Administradora'

  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: Number(process.env.MYSQL_PORT ?? 3310),
    user: process.env.MYSQL_USER ?? 'vitrinecraft',
    password: process.env.MYSQL_PASSWORD ?? 'vitrinecraft_dev',
    database: process.env.MYSQL_DATABASE ?? 'vitrinecraft_dev',
  })

  const db = drizzle(pool, { schema: { usuarios }, mode: 'default' })

  const existente = await db
    .select()
    .from(usuarios)
    .where(eq(usuarios.email, email))
    .limit(1)

  if (existente.length > 0) {
    console.log(`⚠  Admin já existe: ${email}`)
    await pool.end()
    return
  }

  const passwordHash = await bcrypt.hash(senha, 10)
  await db.insert(usuarios).values({
    email,
    passwordHash,
    nome,
    papel: 'admin',
    ativo: true,
  })

  console.log('✓ Admin criado com sucesso')
  console.log(`  email:  ${email}`)
  console.log(`  senha:  ${senha}`)
  console.log('  → troque a senha no primeiro acesso.')

  await pool.end()
}

main().catch((err) => {
  console.error('Erro no seed:', err)
  process.exit(1)
})
