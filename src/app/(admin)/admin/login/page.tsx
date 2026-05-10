import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { signIn } from '@backend/lib/auth'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { Entrada } from '@/frontend/compartilhado/ui/entrada'
import { Rotulo } from '@/frontend/compartilhado/ui/rotulo'

export const metadata: Metadata = {
  title: 'Acesso admin',
  robots: { index: false, follow: false },
}

interface PropsLogin {
  searchParams: { erro?: string; callbackUrl?: string }
}

export default function PaginaLogin({ searchParams }: PropsLogin) {
  async function entrar(formData: FormData) {
    'use server'
    const email = String(formData.get('email') ?? '')
    const password = String(formData.get('password') ?? '')

    try {
      await signIn('credentials', {
        email,
        password,
        redirectTo: searchParams.callbackUrl ?? '/admin/dashboard',
      })
    } catch (err) {
      if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
        throw err
      }
      redirect('/admin/login?erro=credenciais')
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-muted/30 px-4">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          voltar para o site
        </Link>

        <div className="rounded-lg border border-border bg-card p-8 shadow-soft">
          <div className="mb-6 text-center">
            <p className="font-display text-2xl">
              Vitrine<span className="text-primary">Craft</span>
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
              Acesso admin
            </p>
          </div>

          {searchParams.erro && (
            <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              E-mail ou senha inválidos. Tente novamente.
            </div>
          )}

          <form action={entrar} className="space-y-4">
            <div className="space-y-1.5">
              <Rotulo htmlFor="email">E-mail</Rotulo>
              <Entrada
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="voce@dominio.com"
              />
            </div>
            <div className="space-y-1.5">
              <Rotulo htmlFor="password">Senha</Rotulo>
              <Entrada
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                minLength={6}
              />
            </div>
            <Botao type="submit" className="w-full">
              Entrar
            </Botao>
          </form>

          <p className="mt-6 text-center text-[11px] text-muted-foreground">
            Acesso restrito à proprietária e operadoras autorizadas.
          </p>
        </div>
      </div>
    </div>
  )
}
