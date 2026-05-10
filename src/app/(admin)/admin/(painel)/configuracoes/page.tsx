import type { Metadata } from 'next'
import { auth } from '@backend/lib/auth'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  DescricaoCartao,
  TituloCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'

export const metadata: Metadata = { title: 'Configurações' }

export default async function PaginaConfiguracoes() {
  const session = await auth()
  const usuario = session?.user

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Conta e ambiente
        </p>
        <h1 className="mt-1 font-display text-3xl">Configurações</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Visão da sessão atual e dados que serão configuráveis nas próximas fases.
        </p>
      </div>

      <Cartao>
        <CabecalhoCartao>
          <TituloCartao>Sessão atual</TituloCartao>
          <DescricaoCartao>Quem está logado neste momento</DescricaoCartao>
        </CabecalhoCartao>
        <ConteudoCartao className="space-y-3 text-sm">
          <Linha rotulo="Nome" valor={usuario?.name ?? '—'} />
          <Linha rotulo="E-mail" valor={usuario?.email ?? '—'} />
          <Linha
            rotulo="Papel"
            valor={
              <Cracha variante={usuario?.papel === 'admin' ? 'sucesso' : 'accent'}>
                {usuario?.papel ?? '—'}
              </Cracha>
            }
          />
          <Linha rotulo="ID" valor={<code className="text-xs">{usuario?.id ?? '—'}</code>} />
        </ConteudoCartao>
      </Cartao>

      <div className="grid gap-4 md:grid-cols-2">
        <Cartao>
          <CabecalhoCartao>
            <TituloCartao>Identidade da loja</TituloCartao>
            <DescricaoCartao>F2 — configurável pela proprietária</DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao className="space-y-2 text-sm text-muted-foreground">
            <p>· Nome exibido na vitrine</p>
            <p>· Logo / favicon</p>
            <p>· Texto da página &ldquo;Sobre&rdquo;</p>
            <p>· Cores customizadas (override da paleta padrão)</p>
          </ConteudoCartao>
        </Cartao>

        <Cartao>
          <CabecalhoCartao>
            <TituloCartao>Contato e redes</TituloCartao>
            <DescricaoCartao>F2 — atualmente vem de variáveis .env</DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao className="space-y-2 text-sm">
            <Linha
              rotulo="WhatsApp"
              valor={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '(vazio)'}
            />
            <Linha
              rotulo="Instagram"
              valor={
                process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE
                  ? `@${process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE}`
                  : '(vazio)'
              }
            />
          </ConteudoCartao>
        </Cartao>

        <Cartao>
          <CabecalhoCartao>
            <TituloCartao>Usuárias e permissões</TituloCartao>
            <DescricaoCartao>F1+ próximo passo</DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao className="space-y-2 text-sm text-muted-foreground">
            <p>· Convidar operadora (papel &ldquo;operador&rdquo;)</p>
            <p>· Trocar a própria senha</p>
            <p>· Resetar senha de usuária</p>
          </ConteudoCartao>
        </Cartao>

        <Cartao>
          <CabecalhoCartao>
            <TituloCartao>Backup e exportação</TituloCartao>
            <DescricaoCartao>F8 — Deploy</DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao className="space-y-2 text-sm text-muted-foreground">
            <p>· Backup automático diário do MySQL</p>
            <p>· Exportar todos os dados (CSV/JSON)</p>
            <p>· Importar do CardCraft (se aplicável)</p>
          </ConteudoCartao>
        </Cartao>
      </div>
    </div>
  )
}

function Linha({
  rotulo,
  valor,
}: {
  rotulo: string
  valor: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2 last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{rotulo}</span>
      <span className="font-medium text-foreground">{valor}</span>
    </div>
  )
}
