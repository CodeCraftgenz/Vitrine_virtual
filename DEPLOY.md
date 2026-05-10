# Deploy — VitrineCraft em VPS Hostinger

> Modelo: **deploy direto no IP, sem domínio nem SSL** (v1 staging).
> App fica acessível em `http://IP_DA_VPS:8090`.
> Quando comprar/apontar domínio, ativa nginx + Let's Encrypt (seção "Adicionar domínio depois").

---

## Pré-requisitos

- VPS Hostinger Ubuntu 22.04+ (sua KVM 4 já atende com folga)
- Acesso SSH como root (ou usuário com sudo)
- Repositório do projeto no GitHub/GitLab (privado tudo bem)

---

## 1️⃣ Bootstrap da VPS (1ª vez apenas)

SSH na VPS e rode o setup. Ele instala Docker, libera porta no firewall e clona o projeto.

```bash
# Conecte-se
ssh root@187.77.229.205

# Baixa e roda o setup
export REPO_URL="https://github.com/CodeCraftgenz/Vitrine_virtual.git"
curl -fsSL "$REPO_URL/raw/main/infra/scripts/setup-vps.sh" -o /tmp/setup.sh
bash /tmp/setup.sh
```

Saída esperada: Docker instalado, porta `8090/tcp` liberada no UFW, repo clonado em `/opt/vitrinecraft`.

---

## 2️⃣ Configurar variáveis de produção

```bash
cd /opt/vitrinecraft
cp .env.production.example .env.production
nano .env.production
```

Preencha:

| Variável | Como gerar |
|---|---|
| `NEXT_PUBLIC_APP_URL` | `http://187.77.229.205:8090` (IP real) |
| `MYSQL_ROOT_PASSWORD` | `openssl rand -base64 24` |
| `MYSQL_PASSWORD` | `openssl rand -base64 24` |
| `REDIS_PASSWORD` | `openssl rand -base64 24` |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | número da consultora (formato `5511999999999`) |
| `NEXT_PUBLIC_INSTAGRAM_HANDLE` | sem `@` (opcional) |

> ⚠️ NUNCA commite `.env.production`. O `.gitignore` já bloqueia.

---

## 3️⃣ Primeiro deploy

```bash
chmod +x infra/scripts/*.sh   # garante executáveis
./infra/scripts/deploy.sh
```

O script vai:
1. `git pull` (se houver atualização)
2. `docker compose build` (gera imagem da app)
3. `docker compose up -d` (sobe MySQL + Redis + App)
4. Aguarda healthchecks e mostra status

**Demora ~3-5 min** na primeira vez (download das imagens base + build do Next).

Quando terminar, abra: `http://187.77.229.205:8090`

---

## 4️⃣ Criar primeiro admin

```bash
ADMIN_EMAIL=propietaria@vitrinecraft.com.br \
ADMIN_PASSWORD='SuaSenhaForteMin12Chars!' \
ADMIN_NOME='Nome da Proprietária' \
./infra/scripts/seed-admin.sh
```

Login em: `http://187.77.229.205:8090/admin/login`

---

## 5️⃣ Backup automático diário

```bash
# Cria pasta de backups
mkdir -p /opt/backups/vitrinecraft

# Adiciona ao cron (3h da madrugada todos os dias)
(crontab -l 2>/dev/null; echo "0 3 * * * /opt/vitrinecraft/infra/scripts/backup-db.sh >> /var/log/vitrinecraft-backup.log 2>&1") | crontab -

# Testa rodando manualmente
./infra/scripts/backup-db.sh
```

Mantém últimos **14 dias** de dumps em `/opt/backups/vitrinecraft/`.

> Recomendado: configurar `rclone` ou `aws-cli` pra mandar pra S3/R2 fora da VPS.

---

## Operação no dia-a-dia

| Comando | O que faz |
|---|---|
| `./infra/scripts/deploy.sh` | Deploy normal (pull + up) |
| `./infra/scripts/deploy.sh --rebuild` | Rebuild forçado (sem cache) |
| `./infra/scripts/deploy.sh --logs` | Deploy + tail de logs |
| `docker compose -f infra/docker/docker-compose.prod.yml --env-file .env.production logs -f app` | Acompanhar logs do app |
| `docker compose -f infra/docker/docker-compose.prod.yml --env-file .env.production restart app` | Reiniciar só o app |
| `docker compose -f infra/docker/docker-compose.prod.yml --env-file .env.production down` | Para tudo |
| `./infra/scripts/backup-db.sh` | Backup manual agora |

---

## Atualizar o código (deploys subsequentes)

No seu PC:
```bash
git push origin main
```

Na VPS:
```bash
cd /opt/vitrinecraft
./infra/scripts/deploy.sh
```

Pronto.

---

## Adicionar domínio depois (com HTTPS)

Quando a proprietária definir o domínio (ex: `loja.com.br`):

1. **Aponte DNS A** `loja.com.br` → `187.77.229.205` (no painel Hostinger ou registrador).

2. **Mude porta no compose** para `127.0.0.1:8090:3010` (acesso só local — nginx vai expor).

3. **Instale nginx + certbot** na VPS:
   ```bash
   apt-get install -y nginx certbot python3-certbot-nginx
   ```

4. **Use o template** `infra/nginx/vitrinecraft.conf` (a criar) — mesmo padrão do Felipe Bakery, só trocando porta 3000 → 8090 e o domínio.

5. **Emita SSL**:
   ```bash
   certbot --nginx -d loja.com.br -d www.loja.com.br
   ```

6. **Atualize** `NEXT_PUBLIC_APP_URL=https://loja.com.br` no `.env.production` e re-deploy.

---

## Solução de problemas

**App não sobe / healthcheck falha**:
```bash
docker compose -f infra/docker/docker-compose.prod.yml --env-file .env.production logs --tail=100 app
```
Erros comuns:
- `Connection refused` ao MySQL → mysql ainda não healthy. Aguarde 30s e veja `docker ps`.
- `Invalid AUTH_SECRET` → não foi preenchido. Edite `.env.production`.

**Esqueci a senha do admin**:
Rode `seed-admin.sh` de novo com a mesma email — faz UPSERT da senha.

**Reset total (apaga banco)**:
```bash
docker compose -f infra/docker/docker-compose.prod.yml --env-file .env.production down -v
./infra/scripts/deploy.sh
./infra/scripts/seed-admin.sh
```
⚠️ APAGA TUDO.

**Mudou schema do banco** (adicionou tabela nova no código):
O `init/01-schema.sql` só roda na criação do volume. Para ALTERAR tabelas existentes:
```bash
docker compose -f infra/docker/docker-compose.prod.yml --env-file .env.production exec mysql \
  mysql -uvitrinecraft -p<MYSQL_PASSWORD> vitrinecraft < /docker-entrypoint-initdb.d/01-schema.sql
```
(reaplica `CREATE TABLE IF NOT EXISTS` — idempotente)

Pra nova coluna em tabela existente, faça `ALTER TABLE` manual ou use Drizzle migrations.
