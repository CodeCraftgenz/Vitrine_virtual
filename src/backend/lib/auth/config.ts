import type { NextAuthConfig } from 'next-auth'

/**
 * Config "edge-safe" — sem dependências de Node (bcrypt/mysql).
 * Importada pelo middleware. O config completo (com Credentials provider e
 * acesso ao banco) está em ./index.ts e roda só no node runtime.
 */
export const authConfig = {
  pages: {
    signIn: '/admin/login',
  },
  session: { strategy: 'jwt' },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const logado = !!auth?.user
      const ehAdmin = nextUrl.pathname.startsWith('/admin')
      const ehLogin = nextUrl.pathname === '/admin/login'

      if (ehAdmin && !ehLogin && !logado) {
        return Response.redirect(new URL('/admin/login', nextUrl))
      }
      if (ehLogin && logado) {
        return Response.redirect(new URL('/admin/dashboard', nextUrl))
      }
      return true
    },
    jwt({ token, user }) {
      if (user) {
        token.id = (user as { id?: string }).id
        token.papel = (user as { papel?: 'admin' | 'operador' }).papel
        token.nome = user.name ?? undefined
      }
      return token
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.papel = token.papel as 'admin' | 'operador'
        session.user.name = (token.nome as string) ?? session.user.name
      }
      return session
    },
  },
  providers: [], // adicionados no index.ts (node runtime)
} satisfies NextAuthConfig
