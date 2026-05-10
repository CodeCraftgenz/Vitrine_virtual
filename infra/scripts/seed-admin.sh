#!/usr/bin/env bash
# =====================================================
# VitrineCraft — cria o primeiro admin no banco de prod.
# Roda dentro do container app (que já tem tsx + scripts).
#
# Uso:
#   ADMIN_EMAIL=propietaria@dominio.com \
#   ADMIN_PASSWORD=SuaSenhaForte \
#   ADMIN_NOME="Nome Completo" \
#   ./infra/scripts/seed-admin.sh
# =====================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
COMPOSE_FILE="$ROOT_DIR/infra/docker/docker-compose.prod.yml"
ENV_FILE="$ROOT_DIR/.env.production"

ADMIN_EMAIL="${ADMIN_EMAIL:-admin@vitrinecraft.local}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-MUDE_ESSA_SENHA}"
ADMIN_NOME="${ADMIN_NOME:-Administradora}"

# Como o container de prod não tem tsx (só roda standalone), seed roda
# direto no MySQL via SQL puro com bcrypt em Node temporário.

HASH=$(docker run --rm node:22-alpine sh -c "
  npm install --silent --no-audit --no-fund bcryptjs >/dev/null 2>&1 &&
  node -e \"console.log(require('bcryptjs').hashSync('$ADMIN_PASSWORD', 10))\"
")

if [ -z "$HASH" ]; then
  echo "❌ Erro ao gerar hash bcrypt"
  exit 1
fi

# nanoid 24 chars (usa o mesmo formato dos outros IDs do banco)
ID=$(docker run --rm node:22-alpine sh -c "
  npm install --silent --no-audit --no-fund nanoid >/dev/null 2>&1 &&
  node -e \"console.log(require('nanoid').nanoid(24))\"
")

echo "→ Inserindo admin..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T mysql \
  mysql -uvitrinecraft -p"$(grep ^MYSQL_PASSWORD= "$ENV_FILE" | cut -d= -f2-)" vitrinecraft <<EOF
INSERT INTO usuarios (id, email, password_hash, nome, papel, ativo)
VALUES ('$ID', '$ADMIN_EMAIL', '$HASH', '$ADMIN_NOME', 'admin', true)
ON DUPLICATE KEY UPDATE
  password_hash = VALUES(password_hash),
  nome          = VALUES(nome),
  ativo         = true;
EOF

echo ""
echo "✓ Admin criado/atualizado:"
echo "  email: $ADMIN_EMAIL"
echo "  senha: (a que você passou)"
echo ""
echo "⚠ TROQUE a senha no primeiro acesso pelo painel."
