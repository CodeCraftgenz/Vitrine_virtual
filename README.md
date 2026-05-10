# VitrineCraft

> Vitrine digital + CRM admin para atendimento de moda domiciliar personalizado.

Plataforma web para sacoleiras, personal shoppers, consultoras de moda e lojas com atendimento domiciliar. Vitrine pública leve para o cliente final ver as peças disponíveis + admin completo (CRM comportamental) para a proprietária gerenciar clientes, peças, malas de demonstração, visitas e analisar estatísticas de consumo.

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Drizzle ORM** + **MySQL 8**
- **NextAuth v5** (JWT, RBAC admin/operador)
- **Tailwind CSS** + design system **Atelier Premium**
- **Zustand** (state) + **TanStack Query** (data)
- **shadcn/ui** + Radix
- **Docker** (MySQL + Redis em dev)
- Naming PT-BR para componentes (Cabecalho, CartaoPeca, GradeVitrine…)

## Pré-requisitos

- Node.js ≥ 20 (recomendado 22+)
- Docker Desktop (para MySQL/Redis em dev)
- npm ≥ 10

## Setup local (primeira vez)

```bash
# 1. Instalar deps
npm install

# 2. Configurar variáveis
cp .env.example .env.local
# Gerar AUTH_SECRET (openssl rand -base64 32) e colar no .env.local

# 3. Subir MySQL + Redis
npm run db:up

# 4. Rodar migrations (após F2 ter criado schemas)
npm run db:push

# 5. Dev server (porta 3010)
npm run dev
```

Abra <http://localhost:3010>.

## Scripts

| Script | Função |
|---|---|
| `npm run dev` | Dev server na porta **3010** |
| `npm run build` | Build de produção |
| `npm start` | Start produção |
| `npm run db:up` | Sobe MySQL + Redis (Docker) |
| `npm run db:down` | Para containers |
| `npm run db:logs` | Logs do MySQL |
| `npm run db:generate` | Gera SQL de migração a partir do schema |
| `npm run db:migrate` | Aplica migrations |
| `npm run db:push` | Sincroniza schema direto (dev) |
| `npm run db:studio` | UI do Drizzle |

## Portas

| Serviço | Porta |
|---|---|
| Next.js (app) | **3010** |
| MySQL | **3310** |
| Redis | **6381** |

## Estrutura de pastas

```
src/
├── app/
│   ├── (publico)/    # Vitrine pública
│   ├── (admin)/      # CRM (proprietária)
│   └── api/
├── frontend/
│   ├── compartilhado/  # ui/ shadcn em PT-BR + providers + stores
│   ├── publico/        # componentes da vitrine
│   └── admin/          # componentes do CRM
├── backend/
│   ├── modulos/        # clientes, pecas, malas, visitas, demonstracoes…
│   └── lib/            # auth, banco
└── lib/                # utils

banco/
├── schema/        # Drizzle schemas
├── migrations/    # SQL versionado
└── seeds/

infra/
└── docker/        # docker-compose dev + prod
```

## Roadmap

- **F0** Scaffold ✓
- **F1** Auth + admin shell + dark mode
- **F2** Catálogo (peças + categorias + marcas + vitrine pública)
- **F3** CRM clientes + preferências
- **F4** Malas + visitas + demonstrações
- **F5** Vendas + histórico
- **F6** Dashboard + relatórios
- **F7** SEO completo + polimento mobile
- **F8** Deploy Docker + nginx + SSL

## Design System — Atelier Premium

| Token | Hex | Uso |
|---|---|---|
| `cream` | `#FAFAF7` | background |
| `ink` | `#1F1B16` | foreground |
| `champagne` | `#B89878` | primary |
| `rose` | `#C8847B` | accent / CTA secundário |
| `sage` | `#7A8F6F` | success / status "vendida" |
| `terracotta` | `#B85451` | destructive / "recusada" |
| `stone` | `#EFEAE2` | muted |

Tipografia: **Playfair Display** (display) + **Inter** (body).
