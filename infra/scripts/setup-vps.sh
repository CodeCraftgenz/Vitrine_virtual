#!/usr/bin/env bash
# =====================================================
# VitrineCraft — bootstrap inicial da VPS
# Executar UMA VEZ ao provisionar a VPS Hostinger.
# Instala docker, abre porta 8090 no firewall, clona repo.
#
# Uso (como root ou via sudo):
#   curl -fsSL https://raw.githubusercontent.com/CodeCraftgenz/Vitrine_virtual/main/infra/scripts/setup-vps.sh | bash
# =====================================================

set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/CodeCraftgenz/Vitrine_virtual.git}"
INSTALL_DIR="${INSTALL_DIR:-/opt/vitrinecraft}"
APP_PORT="${APP_PORT:-8090}"

echo "→ Atualizando sistema..."
apt-get update -y
apt-get upgrade -y

echo "→ Instalando ferramentas básicas..."
apt-get install -y curl git ufw

# === Docker ===
if ! command -v docker >/dev/null 2>&1; then
  echo "→ Instalando Docker..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
else
  echo "✓ Docker já instalado: $(docker --version)"
fi

# === Firewall ===
echo "→ Configurando firewall (ufw)..."
ufw --force enable
ufw allow OpenSSH
ufw allow "$APP_PORT/tcp" comment "VitrineCraft app"
ufw status

# === Clone do repo ===
if [ ! -d "$INSTALL_DIR" ]; then
  echo "→ Clonando repositório em $INSTALL_DIR..."
  git clone "$REPO_URL" "$INSTALL_DIR"
else
  echo "✓ Diretório $INSTALL_DIR já existe — pulando clone"
fi

cd "$INSTALL_DIR"

# === .env.production ===
if [ ! -f ".env.production" ]; then
  echo ""
  echo "⚠ Próximo passo MANUAL:"
  echo "   cd $INSTALL_DIR"
  echo "   cp .env.production.example .env.production"
  echo "   nano .env.production    # preencha senhas e AUTH_SECRET"
  echo ""
  echo "   Gere AUTH_SECRET com:"
  echo "   openssl rand -base64 32"
  echo ""
  echo "   Depois rode:"
  echo "   ./infra/scripts/deploy.sh"
else
  echo "✓ .env.production já existe — pode rodar deploy.sh"
fi

echo ""
echo "✓ Setup VPS concluído"
