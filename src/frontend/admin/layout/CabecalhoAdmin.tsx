import { LogOut } from 'lucide-react'
import { auth, signOut } from '@backend/lib/auth'
import { BotaoTema } from './BotaoTema'
import { BotaoMenuAdmin } from './BotaoMenuAdmin'

export async function CabecalhoAdmin() {
  const session = await auth()
  const usuario = session?.user

  return (
    <header className="flex h-16 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <BotaoMenuAdmin />
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Bem-vinda
          </p>
          <p className="font-display text-base">
            {usuario?.name ?? usuario?.email ?? 'Admin'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <BotaoTema />
        <form
          action={async () => {
            'use server'
            await signOut({ redirectTo: '/admin/login' })
          }}
        >
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-muted-foreground transition hover:text-destructive"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </form>
      </div>
    </header>
  )
}
