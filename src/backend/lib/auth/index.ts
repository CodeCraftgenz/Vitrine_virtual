import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../banco/cliente'
import { usuarios } from '../../../../banco/schema/usuarios'
import { authConfig } from './config'

const credenciaisSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: 'Admin',
      credentials: {
        email: { label: 'E-mail', type: 'email' },
        password: { label: 'Senha', type: 'password' },
      },
      async authorize(credenciais) {
        const parsed = credenciaisSchema.safeParse(credenciais)
        if (!parsed.success) return null

        const { email, password } = parsed.data
        const [usuario] = await db
          .select()
          .from(usuarios)
          .where(eq(usuarios.email, email))
          .limit(1)

        if (!usuario || !usuario.ativo) return null

        const ok = await bcrypt.compare(password, usuario.passwordHash)
        if (!ok) return null

        return {
          id: usuario.id,
          email: usuario.email,
          name: usuario.nome,
          papel: usuario.papel,
        }
      },
    }),
  ],
})
