/**
 * Seed do catálogo inicial — categorias, marcas e 12 peças fitness.
 * Idempotente: ignora itens já existentes.
 *
 * Uso: npm run db:seed:catalogo
 */

import 'dotenv/config'
import mysql from 'mysql2/promise'
import { drizzle } from 'drizzle-orm/mysql2'
import { eq } from 'drizzle-orm'
import slugify from 'slugify'
import { categorias } from '../schema/categorias'
import { marcas } from '../schema/marcas'
import { pecas, pecaFotos } from '../schema/pecas'

const slug = (s: string) => slugify(s, { lower: true, strict: true, locale: 'pt' })

const CATEGORIAS = [
  'Tops',
  'Leggings',
  'Conjuntos',
  'Regatas',
  'Shorts',
  'Jaquetas',
  'Calças',
  'Macacões',
  'Blusas',
]

const MARCAS = ['Atelier Move', 'Vivá Fit', 'Lumi Sport']

interface PecaSeed {
  nome: string
  marca: string
  categoria: string
  tamanho: string
  cor: string
  tecido: string
  emDestaque: boolean
  status:
    | 'disponivel'
    | 'reservado'
    | 'em_demonstracao'
    | 'vendido'
  qtd: number
  foto: string
}

const PECAS: PecaSeed[] = [
  {
    nome: 'Top Cropped Essential',
    marca: 'Atelier Move',
    categoria: 'Tops',
    tamanho: 'M',
    cor: 'Preto',
    tecido: 'Suplex',
    emDestaque: true,
    status: 'disponivel',
    qtd: 5,
    foto: 'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Legging Cintura Alta Sculpt',
    marca: 'Atelier Move',
    categoria: 'Leggings',
    tamanho: 'M',
    cor: 'Grafite',
    tecido: 'Poliamida + Elastano',
    emDestaque: true,
    status: 'disponivel',
    qtd: 3,
    foto: 'https://images.unsplash.com/photo-1597460927195-a6c823cc0d0e?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Conjunto Rosé Soft',
    marca: 'Vivá Fit',
    categoria: 'Conjuntos',
    tamanho: 'P',
    cor: 'Rosé',
    tecido: 'Suplex Premium',
    emDestaque: true,
    status: 'disponivel',
    qtd: 2,
    foto: 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Regata Respirável',
    marca: 'Lumi Sport',
    categoria: 'Regatas',
    tamanho: 'G',
    cor: 'Areia',
    tecido: 'Dry-Fit',
    emDestaque: false,
    status: 'disponivel',
    qtd: 4,
    foto: 'https://images.unsplash.com/photo-1617383619394-7538367ccdfc?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Short Saia Active',
    marca: 'Vivá Fit',
    categoria: 'Shorts',
    tamanho: 'M',
    cor: 'Preto',
    tecido: 'Poliamida',
    emDestaque: false,
    status: 'em_demonstracao',
    qtd: 1,
    foto: 'https://images.unsplash.com/photo-1597460761698-96b956db397f?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Jaqueta Corta-Vento Leve',
    marca: 'Lumi Sport',
    categoria: 'Jaquetas',
    tamanho: 'M',
    cor: 'Sage',
    tecido: 'Nylon Ripstop',
    emDestaque: true,
    status: 'disponivel',
    qtd: 2,
    foto: 'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Top com Bojo Removível',
    marca: 'Atelier Move',
    categoria: 'Tops',
    tamanho: 'P',
    cor: 'Champagne',
    tecido: 'Suplex',
    emDestaque: false,
    status: 'disponivel',
    qtd: 3,
    foto: 'https://images.unsplash.com/photo-1597460761656-a385a8fa6b70?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Calça Flare Studio',
    marca: 'Vivá Fit',
    categoria: 'Calças',
    tamanho: 'M',
    cor: 'Preto',
    tecido: 'Cotton + Elastano',
    emDestaque: false,
    status: 'disponivel',
    qtd: 4,
    foto: 'https://images.unsplash.com/photo-1597586309263-2b6668e87303?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Macacão Body Active',
    marca: 'Atelier Move',
    categoria: 'Macacões',
    tamanho: 'M',
    cor: 'Preto',
    tecido: 'Poliamida Premium',
    emDestaque: false,
    status: 'disponivel',
    qtd: 1,
    foto: 'https://images.unsplash.com/photo-1706029831374-e236f69cbe8b?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Cropped Manga Longa',
    marca: 'Lumi Sport',
    categoria: 'Tops',
    tamanho: 'P',
    cor: 'Cinza Mescla',
    tecido: 'Algodão + Elastano',
    emDestaque: false,
    status: 'vendido',
    qtd: 0,
    foto: 'https://images.unsplash.com/photo-1582142306909-195724d33ffc?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Short Ciclista Cintura Alta',
    marca: 'Vivá Fit',
    categoria: 'Shorts',
    tamanho: 'M',
    cor: 'Preto',
    tecido: 'Suplex',
    emDestaque: false,
    status: 'disponivel',
    qtd: 6,
    foto: 'https://images.unsplash.com/flagged/photo-1595559786009-a696d446ad4a?w=800&q=80&auto=format&fit=crop',
  },
  {
    nome: 'Blusa Térmica Soft',
    marca: 'Lumi Sport',
    categoria: 'Blusas',
    tamanho: 'G',
    cor: 'Rosé',
    tecido: 'Térmico',
    emDestaque: false,
    status: 'disponivel',
    qtd: 2,
    foto: 'https://images.unsplash.com/photo-1612312404483-b0696579540d?w=800&q=80&auto=format&fit=crop',
  },
]

async function main() {
  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: Number(process.env.MYSQL_PORT ?? 3310),
    user: process.env.MYSQL_USER ?? 'vitrinecraft',
    password: process.env.MYSQL_PASSWORD ?? 'vitrinecraft_dev',
    database: process.env.MYSQL_DATABASE ?? 'vitrinecraft_dev',
  })

  const db = drizzle(pool, {
    schema: { categorias, marcas, pecas, pecaFotos },
    mode: 'default',
  })

  // 1. Categorias
  const catMap = new Map<string, string>()
  for (let i = 0; i < CATEGORIAS.length; i++) {
    const nome = CATEGORIAS[i]
    const existente = await db
      .select()
      .from(categorias)
      .where(eq(categorias.nome, nome))
      .limit(1)

    if (existente.length > 0) {
      catMap.set(nome, existente[0].id)
      continue
    }

    await db.insert(categorias).values({
      nome,
      slug: slug(nome),
      ordem: i,
      ativa: true,
    })
    const [novo] = await db
      .select()
      .from(categorias)
      .where(eq(categorias.nome, nome))
      .limit(1)
    catMap.set(nome, novo.id)
  }
  console.log(`✓ ${catMap.size} categorias`)

  // 2. Marcas
  const marcaMap = new Map<string, string>()
  for (const nome of MARCAS) {
    const existente = await db
      .select()
      .from(marcas)
      .where(eq(marcas.nome, nome))
      .limit(1)

    if (existente.length > 0) {
      marcaMap.set(nome, existente[0].id)
      continue
    }

    await db.insert(marcas).values({
      nome,
      slug: slug(nome),
      ativa: true,
    })
    const [novo] = await db
      .select()
      .from(marcas)
      .where(eq(marcas.nome, nome))
      .limit(1)
    marcaMap.set(nome, novo.id)
  }
  console.log(`✓ ${marcaMap.size} marcas`)

  // 3. Peças + fotos
  let inseridas = 0
  for (const p of PECAS) {
    const pecaSlug = slug(p.nome)
    const existente = await db
      .select()
      .from(pecas)
      .where(eq(pecas.slug, pecaSlug))
      .limit(1)

    if (existente.length > 0) continue

    await db.insert(pecas).values({
      nome: p.nome,
      slug: pecaSlug,
      categoriaId: catMap.get(p.categoria) ?? null,
      marcaId: marcaMap.get(p.marca) ?? null,
      tamanho: p.tamanho,
      cor: p.cor,
      tecido: p.tecido,
      emDestaque: p.emDestaque,
      status: p.status,
      qtdDisponivel: p.qtd,
    })

    const [pecaNova] = await db
      .select()
      .from(pecas)
      .where(eq(pecas.slug, pecaSlug))
      .limit(1)

    await db.insert(pecaFotos).values({
      pecaId: pecaNova.id,
      url: p.foto,
      ordem: 0,
    })

    inseridas++
  }
  console.log(`✓ ${inseridas} peças (${PECAS.length - inseridas} já existiam)`)

  await pool.end()
}

main().catch((err) => {
  console.error('Erro no seed:', err)
  process.exit(1)
})
