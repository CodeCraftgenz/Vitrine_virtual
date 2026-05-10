# VitrineCraft — Instruções para Claude Code

> Este arquivo é lido automaticamente pelo Claude em qualquer sessão dentro deste projeto.
> Mantém convenções, decisões arquiteturais e atalhos para evitar repetir contexto.

## Identidade do projeto

VitrineCraft é uma **vitrine digital + CRM admin** para atendimento de moda domiciliar.
- Vitrine pública: catálogo simples, sem checkout (vendas presenciais).
- Admin (parte mais importante): gestão de clientes, peças, malas de demonstração, visitas, demonstrações peça-a-peça, histórico, dashboard.
- Template genérico — proprietária real será definida depois e configura via `/admin/configuracoes`.

## Stack canônica (não mudar sem combinar)

- Next.js 14 App Router + TypeScript
- Drizzle ORM + **MySQL 8** (não Postgres)
- NextAuth v5 (JWT, sem DB adapter) com RBAC: `admin`, `operador`
- Tailwind CSS + paleta **Atelier Premium** (tokens em `globals.css`)
- shadcn/ui via Radix
- Zustand (state) + TanStack Query (data)
- Docker para MySQL + Redis em dev

## Convenções de código

### Naming PT-BR para componentes e pastas
Herdado do projeto-espelho Felipe_Bakery. Exemplos:
- `Cabecalho.tsx`, `Rodape.tsx`, `BarraLateral.tsx`
- `CartaoPeca.tsx`, `GradeVitrine.tsx`, `FiltrosVitrine.tsx`
- `FormularioCliente.tsx`, `TabelaPecas.tsx`
- `botao.tsx`, `cartao.tsx`, `entrada.tsx`, `cracha.tsx` (shadcn em PT-BR)

Backend modules e lib em PT-BR também: `modulos/clientes`, `modulos/malas`.

### Server Components por padrão
- Não adicione `'use client'` sem necessidade real (forms, hooks, eventos).
- Server Components fazem queries diretas via Drizzle.
- Use React Query no client apenas para mutações otimistas e listas filtráveis.

### Validação
- **Sempre** com Zod em qualquer entrada externa (forms, API routes, server actions).
- `react-hook-form` + `@hookform/resolvers/zod` no frontend.

### Aliases TS
- `@/*` → `src/*`
- `@frontend/*` → `src/frontend/*`
- `@backend/*` → `src/backend/*`
- `@compartilhado/*` → `src/frontend/compartilhado/*`
- `@schema/*` → `banco/schema/*`

## Estrutura

```
src/app/(publico)/    # rotas públicas: vitrine, peca, sobre, contato
src/app/(admin)/      # rotas protegidas: /admin/*
src/frontend/         # componentes (compartilhado, publico, admin)
src/backend/modulos/  # queries e use-cases por domínio
banco/schema/         # tabelas Drizzle
infra/docker/         # docker-compose dev + prod
```

## Schema do banco (planejado)

Tabelas (ordem de dependência):
1. `usuarios` (admin/operador)
2. `clientes` + `preferencias_cliente`
3. `categorias`, `marcas`
4. `pecas` (FK categoria, marca)
5. `malas`, `mala_itens` (FK cliente, peca)
6. `visitas` (FK cliente, mala)
7. `demonstracoes` (FK visita, peca + status)
8. `vendas` (FK cliente)
9. `audit_logs`, `configuracoes`

Status de peça: `disponivel | reservado | em_demonstracao | vendido`
Status de demonstração: `demonstrada | aprovada | recusada | vendida | devolvida | interesse_futuro`

## Portas

- Next.js: **3010**
- MySQL: **3309**
- Redis: **6381**

(Não conflita com CardCraft 3000/3306, Felipe_Bakery, AgendaCraft 3001/3307, FidelCraft 3002/3308.)

## Comandos frequentes

```bash
npm run dev          # dev server porta 3010
npm run db:up        # sobe MySQL+Redis docker
npm run db:push      # sincroniza schema (dev)
npm run db:studio    # UI Drizzle
npm run build        # build produção
```

## Decisões arquiteturais já tomadas

- **Sem checkout online na v1**: vendas são presenciais. CTA público é WhatsApp.
- **Upload de fotos**: local (`public/uploads/`) em dev, S3/R2 em prod (configurável via env).
- **Sem IA na v1**: motor de "recomendações" é rule-based (matching de preferências + histórico).
- **Multi-tenant**: NÃO. Cada deploy = uma vendedora. Se virar SaaS multi-loja, é refactor futuro.
- **Mobile-first**: 80% do uso da admin será no celular durante visitas.

## O que NÃO fazer

- Não usar PHP, n8n ou tokens de IA pagos (restrição da família Craft).
- Não trocar MySQL por Postgres sem combinar.
- Não criar pasta `components/` na raiz — use `src/frontend/{compartilhado,publico,admin}`.
- Não commitar `.env`, `node_modules`, `public/uploads/`.
- Não usar emojis em código/commits.

## Roadmap

F0 ✓ scaffold | F1 auth+admin shell | F2 catálogo | F3 CRM clientes | F4 malas+visitas | F5 vendas | F6 dashboard | F7 SEO+polimento | F8 deploy
