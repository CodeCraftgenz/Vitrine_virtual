import { promises as fs } from 'fs'
import path from 'path'
import sharp from 'sharp'
import { nanoid } from 'nanoid'

const PASTA_UPLOADS = path.join(process.cwd(), 'public', 'uploads', 'pecas')
const URL_BASE = '/uploads/pecas'
const MAX_BYTES = 8 * 1024 * 1024 // 8MB
const MIME_PERMITIDOS = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
])

async function garantirPasta() {
  await fs.mkdir(PASTA_UPLOADS, { recursive: true })
}

/**
 * Recebe um File (do FormData), valida, otimiza para WebP e salva.
 * Retorna a URL pública (ex: /uploads/pecas/abc123.webp).
 */
export async function salvarFotoOtimizada(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error('Arquivo vazio')
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Arquivo maior que 8MB')
  }
  if (!MIME_PERMITIDOS.has(file.type)) {
    throw new Error(`Formato não permitido: ${file.type}`)
  }

  await garantirPasta()

  const buffer = Buffer.from(await file.arrayBuffer())
  const nomeArquivo = `${nanoid(20)}.webp`
  const destino = path.join(PASTA_UPLOADS, nomeArquivo)

  await sharp(buffer)
    .rotate() // respeita EXIF
    .resize({ width: 1200, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(destino)

  return `${URL_BASE}/${nomeArquivo}`
}

/**
 * Apaga uma foto do disco. Aceita URL relativa ou path completo.
 * Não falha se o arquivo não existir.
 */
export async function apagarFoto(urlOuPath: string): Promise<void> {
  // Só apaga arquivos servidos por nós (URLs externas tipo unsplash são ignoradas)
  if (!urlOuPath.startsWith(URL_BASE)) return

  const nomeArquivo = path.basename(urlOuPath)
  const arquivo = path.join(PASTA_UPLOADS, nomeArquivo)
  try {
    await fs.unlink(arquivo)
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err
  }
}
