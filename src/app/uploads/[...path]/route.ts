/**
 * Serve arquivos de /public/uploads/* em runtime.
 *
 * O Next.js standalone só copia o conteúdo de /public que existia no momento
 * do BUILD. Arquivos enviados via formulário admin em runtime ficam no volume
 * Docker (vitrinecraft_uploads_data) mas o Next nativo retorna 404.
 *
 * Esta rota lê o arquivo direto do disco e devolve com cache agressivo.
 * Sanitiza path traversal antes de ler.
 */
import { promises as fs } from 'fs'
import path from 'path'
import { NextResponse } from 'next/server'

const UPLOADS_BASE = path.join(process.cwd(), 'public', 'uploads')

const MIME: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
}

export async function GET(
  _req: Request,
  { params }: { params: { path: string[] } },
) {
  const segments = params.path || []
  if (segments.length === 0) {
    return new NextResponse('Not Found', { status: 404 })
  }

  // Resolve o caminho final e impede path traversal (ex: ../../etc/passwd)
  const filePath = path.resolve(UPLOADS_BASE, ...segments)
  if (!filePath.startsWith(UPLOADS_BASE + path.sep) && filePath !== UPLOADS_BASE) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  try {
    const buffer = await fs.readFile(filePath)
    const ext = path.extname(filePath).toLowerCase()
    const mimeType = MIME[ext] ?? 'application/octet-stream'
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': mimeType,
        // Imagens uploadadas têm nome único (nanoid) — cache forever é seguro.
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new NextResponse('Not Found', { status: 404 })
  }
}
