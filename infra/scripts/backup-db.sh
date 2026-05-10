#!/usr/bin/env bash
# =====================================================
# VitrineCraft — backup do MySQL (mysqldump)
# Salva dump compactado em /opt/backups/vitrinecraft/
# Mantém últimos 14 dias.
#
# Recomendado em cron:
#   0 3 * * * /opt/vitrinecraft/infra/scripts/backup-db.sh
# =====================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
ENV_FILE="$ROOT_DIR/.env.production"
COMPOSE_FILE="$ROOT_DIR/infra/docker/docker-compose.prod.yml"

BACKUP_DIR="${BACKUP_DIR:-/opt/backups/vitrinecraft}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

mkdir -p "$BACKUP_DIR"

STAMP=$(date +'%Y-%m-%d_%H-%M-%S')
ARQUIVO="$BACKUP_DIR/vitrinecraft_${STAMP}.sql.gz"

echo "→ Backup MySQL → $ARQUIVO"
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T mysql \
  mysqldump \
    -uroot \
    -p"$(grep ^MYSQL_ROOT_PASSWORD= "$ENV_FILE" | cut -d= -f2-)" \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    "$(grep ^MYSQL_DATABASE= "$ENV_FILE" | cut -d= -f2- || echo vitrinecraft)" \
  | gzip > "$ARQUIVO"

TAMANHO=$(du -h "$ARQUIVO" | cut -f1)
echo "✓ $ARQUIVO ($TAMANHO)"

# Retenção: apaga dumps mais velhos que N dias
echo "→ Removendo backups com mais de $RETENTION_DAYS dias..."
find "$BACKUP_DIR" -name "vitrinecraft_*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete

echo "✓ Backup concluído. Total no disco:"
ls -lh "$BACKUP_DIR" | tail -n +2
