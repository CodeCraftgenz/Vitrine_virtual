import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  Cake,
  Edit3,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Shirt,
  Sparkles,
  Tag,
} from 'lucide-react'
import { buscarClientePorId } from '@backend/modulos/clientes/queries'
import { listarDemonstracoesCliente } from '@backend/modulos/malas/queries'
import {
  recomendarParaCliente,
  pecasInteresseFuturoPendente,
} from '@backend/modulos/recomendacoes/queries'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  DescricaoCartao,
  TituloCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { CrachaResultadoDemo } from '@/frontend/admin/malas/CrachaStatusMala'
import { formatarData } from '@/lib/utils'

export const dynamic = 'force-dynamic'

const FREQ_LABEL: Record<string, string> = {
  semanal: 'Compra semanal',
  quinzenal: 'Compra quinzenal',
  mensal: 'Compra mensal',
  esporadica: 'Compra esporádica',
  desconhecida: 'Frequência ainda não mapeada',
}

interface Props {
  params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cliente = await buscarClientePorId(params.id)
  return { title: cliente?.nome ?? 'Cliente' }
}

export default async function PaginaDetalheCliente({ params }: Props) {
  const cliente = await buscarClientePorId(params.id)
  if (!cliente) notFound()
  const [historico, sugeridas, interesseFuturo] = await Promise.all([
    listarDemonstracoesCliente(params.id),
    recomendarParaCliente(params.id, 6),
    pecasInteresseFuturoPendente(params.id),
  ])

  const prefs = cliente.preferencias
  const wpp = (cliente.whatsapp ?? cliente.telefone).replace(/\D/g, '')
  const enderecoCompleto = [
    cliente.endereco,
    cliente.bairro,
    cliente.cidade && cliente.estado
      ? `${cliente.cidade}/${cliente.estado}`
      : cliente.cidade,
  ]
    .filter(Boolean)
    .join(' · ')

  const cores = (csv: string | null) =>
    (csv ?? '').split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/clientes"
          className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> voltar para clientes
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl">{cliente.nome}</h1>
              {!cliente.ativa && <Cracha variante="suave">Inativa</Cracha>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Cadastrada em {formatarData(cliente.criadoEm)} ·{' '}
              {prefs?.frequenciaCompra
                ? FREQ_LABEL[prefs.frequenciaCompra]
                : 'Frequência ainda não mapeada'}
            </p>
          </div>
          <div className="flex gap-2">
            <a
              href={`https://wa.me/${wpp}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Botao variante="contorno">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </Botao>
            </a>
            <Link href={`/admin/clientes/${cliente.id}/editar`}>
              <Botao>
                <Edit3 className="h-4 w-4" />
                Editar
              </Botao>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Coluna esquerda — contato */}
        <div className="space-y-6">
          <Cartao>
            <CabecalhoCartao>
              <TituloCartao>Contato</TituloCartao>
            </CabecalhoCartao>
            <ConteudoCartao className="space-y-3 text-sm">
              <Linha
                icone={<Phone className="h-4 w-4" />}
                rotulo="Telefone"
                valor={cliente.telefone}
              />
              {cliente.whatsapp && cliente.whatsapp !== cliente.telefone && (
                <Linha
                  icone={<MessageCircle className="h-4 w-4" />}
                  rotulo="WhatsApp"
                  valor={cliente.whatsapp}
                />
              )}
              {cliente.email && (
                <Linha
                  icone={<Mail className="h-4 w-4" />}
                  rotulo="E-mail"
                  valor={cliente.email}
                />
              )}
              {cliente.aniversario && (
                <Linha
                  icone={<Cake className="h-4 w-4" />}
                  rotulo="Aniversário"
                  valor={formatarData(cliente.aniversario)}
                />
              )}
              {enderecoCompleto && (
                <Linha
                  icone={<MapPin className="h-4 w-4" />}
                  rotulo="Endereço"
                  valor={enderecoCompleto}
                />
              )}
            </ConteudoCartao>
          </Cartao>

          {cliente.observacoes && (
            <Cartao>
              <CabecalhoCartao>
                <TituloCartao>Observações</TituloCartao>
              </CabecalhoCartao>
              <ConteudoCartao>
                <p className="whitespace-pre-line text-sm text-muted-foreground">
                  {cliente.observacoes}
                </p>
              </ConteudoCartao>
            </Cartao>
          )}
        </div>

        {/* Coluna central — preferências */}
        <div className="space-y-6 lg:col-span-2">
          <Cartao>
            <CabecalhoCartao>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <TituloCartao>Perfil de moda</TituloCartao>
              </div>
              <DescricaoCartao>
                Use essas informações para escolher peças certas em cada visita
              </DescricaoCartao>
            </CabecalhoCartao>
            <ConteudoCartao className="space-y-5">
              {/* Tamanhos */}
              <div className="grid grid-cols-3 gap-3">
                <Bloco
                  rotulo="Cima"
                  valor={prefs?.tamanhoSuperior ?? '—'}
                  icone={<Shirt className="h-3.5 w-3.5" />}
                />
                <Bloco
                  rotulo="Baixo"
                  valor={prefs?.tamanhoInferior ?? '—'}
                />
                <Bloco
                  rotulo="Calçado"
                  valor={prefs?.numeracaoCalcado ?? '—'}
                />
              </div>

              {/* Cores */}
              <SecaoTags
                titulo="Cores preferidas"
                tags={cores(prefs?.coresPreferidas ?? null)}
                variante="sucesso"
                vazio="Nenhuma cor preferida registrada ainda"
              />
              <SecaoTags
                titulo="Cores rejeitadas"
                tags={cores(prefs?.coresRejeitadas ?? null)}
                variante="destrutivo"
                vazio="Nada rejeitado por enquanto"
              />
              <SecaoTags
                titulo="Estilos"
                tags={cores(prefs?.estilos ?? null)}
                variante="accent"
                vazio="Estilos ainda não mapeados"
              />
              <SecaoTags
                titulo="Marcas favoritas"
                tags={cores(prefs?.marcasFavoritas ?? null)}
                variante="padrao"
                vazio="Marcas ainda não mapeadas"
              />

              {prefs?.notasComerciais && (
                <div className="rounded-md border border-border bg-muted/30 p-4">
                  <p className="mb-1.5 text-xs uppercase tracking-widest text-muted-foreground">
                    Notas comerciais
                  </p>
                  <p className="whitespace-pre-line text-sm">
                    {prefs.notasComerciais}
                  </p>
                </div>
              )}
            </ConteudoCartao>
          </Cartao>

          {interesseFuturo.length > 0 && (
            <Cartao className="border-accent/40">
              <CabecalhoCartao>
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-accent" />
                  <TituloCartao>Interesse futuro pendente</TituloCartao>
                </div>
                <DescricaoCartao>
                  Peças que ela gostou e ainda estão disponíveis — leve na próxima visita
                </DescricaoCartao>
              </CabecalhoCartao>
              <ConteudoCartao>
                <div className="grid gap-2 sm:grid-cols-2">
                  {interesseFuturo.map((p) => (
                    <Link
                      key={p.demoId}
                      href={`/peca/${p.pecaSlug}`}
                      target="_blank"
                      className="flex items-start gap-3 rounded-md border border-accent/30 bg-accent/5 p-2 transition hover:bg-accent/10"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {p.pecaNome}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {[p.marcaNome, `Tam ${p.pecaTamanho}`, p.pecaCor]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        {p.observacao && (
                          <p className="mt-1 text-[11px] italic text-muted-foreground">
                            &ldquo;{p.observacao}&rdquo;
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {formatarData(p.registradoEm)}
                      </span>
                    </Link>
                  ))}
                </div>
              </ConteudoCartao>
            </Cartao>
          )}

          {sugeridas.length > 0 && (
            <Cartao>
              <CabecalhoCartao>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <TituloCartao>Sugestões para próxima visita</TituloCartao>
                </div>
                <DescricaoCartao>
                  Peças com maior afinidade ao perfil dela (algoritmo baseado em preferências + histórico)
                </DescricaoCartao>
              </CabecalhoCartao>
              <ConteudoCartao>
                <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-3">
                  {sugeridas.map((s) => (
                    <Link
                      key={s.id}
                      href={`/peca/${s.slug}`}
                      target="_blank"
                      className="group flex flex-col overflow-hidden rounded-md border border-border bg-card transition hover:border-primary/40"
                    >
                      <div className="relative aspect-[3/4] bg-muted">
                        {s.foto && (
                          <Image
                            src={s.foto}
                            alt=""
                            fill
                            sizes="160px"
                            className="object-cover"
                          />
                        )}
                        <div className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
                          {s.score}%
                        </div>
                      </div>
                      <div className="space-y-0.5 p-2">
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                          {s.marcaNome}
                        </p>
                        <p className="line-clamp-1 text-xs font-medium">
                          {s.nome}
                        </p>
                        {s.motivos[0] && (
                          <p className="line-clamp-1 text-[10px] text-success">
                            ✓ {s.motivos[0]}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/admin/malas/nova"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                >
                  Montar mala com essas sugestões →
                </Link>
              </ConteudoCartao>
            </Cartao>
          )}

          <Cartao>
            <CabecalhoCartao>
              <div className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-muted-foreground" />
                <TituloCartao>Histórico de demonstrações</TituloCartao>
              </div>
              <DescricaoCartao>
                {historico.length === 0
                  ? 'Nenhuma demonstração registrada ainda'
                  : `${historico.length} ${
                      historico.length === 1 ? 'registro' : 'registros'
                    }`}
              </DescricaoCartao>
            </CabecalhoCartao>
            <ConteudoCartao>
              {historico.length === 0 ? (
                <div className="grid h-24 place-items-center rounded-md border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
                  Apareceu aqui assim que você concluir uma visita com esta cliente.
                </div>
              ) : (
                <ul className="space-y-2">
                  {historico.map((h) => (
                    <li
                      key={h.demoId}
                      className="flex items-start gap-3 rounded-md border border-border bg-background p-3"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-foreground">
                            {h.pecaNome}
                          </p>
                          <CrachaResultadoDemo resultado={h.resultado} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {[h.marcaNome, h.categoriaNome, `Tam ${h.pecaTamanho}`, h.pecaCor]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        {h.observacao && (
                          <p className="mt-1 text-xs italic text-muted-foreground">
                            &ldquo;{h.observacao}&rdquo;
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatarData(h.registradoEm)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </ConteudoCartao>
          </Cartao>
        </div>
      </div>
    </div>
  )
}

function Linha({
  icone,
  rotulo,
  valor,
}: {
  icone: React.ReactNode
  rotulo: string
  valor: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted-foreground">{icone}</span>
      <div className="flex-1">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          {rotulo}
        </p>
        <p className="text-foreground">{valor}</p>
      </div>
    </div>
  )
}

function Bloco({
  rotulo,
  valor,
  icone,
}: {
  rotulo: string
  valor: string
  icone?: React.ReactNode
}) {
  return (
    <div className="rounded-md border border-border bg-muted/30 p-3 text-center">
      <p className="flex items-center justify-center gap-1 text-xs uppercase tracking-widest text-muted-foreground">
        {icone}
        {rotulo}
      </p>
      <p className="mt-1 font-display text-lg">{valor}</p>
    </div>
  )
}

function SecaoTags({
  titulo,
  tags,
  variante,
  vazio,
}: {
  titulo: string
  tags: string[]
  variante: 'sucesso' | 'destrutivo' | 'accent' | 'padrao'
  vazio: string
}) {
  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
        {titulo}
      </p>
      {tags.length === 0 ? (
        <p className="text-xs italic text-muted-foreground">{vazio}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <Cracha key={t} variante={variante}>
              {t}
            </Cracha>
          ))}
        </div>
      )}
    </div>
  )
}
