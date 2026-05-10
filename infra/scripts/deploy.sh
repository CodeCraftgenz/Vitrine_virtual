#!/usr/bin/env bash
# =====================================================
# VitrineCraft — script de deploy idempotente
# Roda na VPS, dentro de /opt/vitrinecraft (ou onde
# tiver clonado o repo).
#
# Uso:
#   ./infra/scripts/deploy.sh           # deploy normal (pull + build + up)
#   ./infra/scripts/deploy.sh --rebuild # força rebuild da imagem
#   ./infra/scripts/deploy.sh --logs    # mostra logs após subir
# =====================================================

set -euo pipefail

# Caminho absoluto da raiz do projeto (independe de onde foi chamado)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
COMPOSE_FILE="$ROOT_DIR/infra/docker/docker-compose.prod.yml"
ENV_FILE="$ROOT_DIR/.env.production"

cd "$ROOT_DIR"

# === Validações ===
if [ ! -f "$ENV_FILE" ]; then
  echo "❌ Arquivo .env.production não existe."
  echo "   Copie .env.production.example e preencha:"
  echo "   cp .env.production.example .env.production && nano .env.production"
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "❌ Docker não instalado. Instale antes de rodar:"
  echo "   curl -fsSL https://get.docker.com | sh"
  exit 1
fi

# === Pull do código ===
if [ -d ".git" ]; then
  echo "→ git pull..."
  git pull --ff-only
else
  echo "⚠ Não é repo git, pulando git pull"
fi

# === Build + up ===
REBUILD_FLAG=""
SHOW_LOGS=false
for arg in "$@"; do
  case "$arg" in
    --rebuild) REBUILD_FLAG="--build --no-cache" ;;
    --logs) SHOW_LOGS=true ;;
  esac
done

echo "→ docker compose up..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" up -d --build $REBUILD_FLAG

echo "→ aguardando containers ficarem healthy..."
sleep 10

echo ""
echo "=== Status ==="
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" ps

echo ""
echo "✓ Deploy concluído"
echo "  App: http://$(curl -s ifconfig.me 2>/dev/null || echo localhost):8090"

if $SHOW_LOGS; then
  echo ""
  echo "→ Acompanhando logs (Ctrl+C pra sair)..."
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" logs -f --tail=50 app
fi
