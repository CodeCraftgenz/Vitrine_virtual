-- =====================================================
-- VitrineCraft — schema inicial (executado 1x pelo MySQL
-- quando o volume é criado vazio)
-- Para mudanças de schema posteriores, use migrations
-- via drizzle-kit ou ALTER TABLE manual.
-- =====================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- ----- Usuários (F1: admin) -----
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` varchar(32) NOT NULL,
  `email` varchar(191) NOT NULL,
  `password_hash` varchar(191) NOT NULL,
  `nome` varchar(120) NOT NULL,
  `papel` enum('admin','operador') NOT NULL DEFAULT 'admin',
  `ativo` boolean NOT NULL DEFAULT true,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuarios_email_unique` (`email`)
);

-- ----- Catálogo (F2: pecas) -----
CREATE TABLE IF NOT EXISTS `categorias` (
  `id` varchar(32) NOT NULL,
  `nome` varchar(80) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `ordem` int NOT NULL DEFAULT 0,
  `ativa` boolean NOT NULL DEFAULT true,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categorias_nome_unique` (`nome`),
  UNIQUE KEY `categorias_slug_unique` (`slug`)
);

CREATE TABLE IF NOT EXISTS `marcas` (
  `id` varchar(32) NOT NULL,
  `nome` varchar(80) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `ativa` boolean NOT NULL DEFAULT true,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `marcas_nome_unique` (`nome`),
  UNIQUE KEY `marcas_slug_unique` (`slug`)
);

CREATE TABLE IF NOT EXISTS `pecas` (
  `id` varchar(32) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `slug` varchar(200) NOT NULL,
  `categoria_id` varchar(32) DEFAULT NULL,
  `marca_id` varchar(32) DEFAULT NULL,
  `tamanho` varchar(20) NOT NULL,
  `cor` varchar(60) DEFAULT NULL,
  `tecido` varchar(100) DEFAULT NULL,
  `colecao` varchar(80) DEFAULT NULL,
  `descricao` text,
  `em_destaque` boolean NOT NULL DEFAULT false,
  `status` enum('disponivel','reservado','em_demonstracao','vendido') NOT NULL DEFAULT 'disponivel',
  `qtd_disponivel` int NOT NULL DEFAULT 1,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pecas_slug_unique` (`slug`),
  KEY `pecas_categoria_idx` (`categoria_id`),
  KEY `pecas_marca_idx` (`marca_id`),
  KEY `pecas_status_idx` (`status`),
  CONSTRAINT `pecas_categoria_fk` FOREIGN KEY (`categoria_id`) REFERENCES `categorias`(`id`) ON DELETE SET NULL,
  CONSTRAINT `pecas_marca_fk` FOREIGN KEY (`marca_id`) REFERENCES `marcas`(`id`) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS `peca_fotos` (
  `id` varchar(32) NOT NULL,
  `peca_id` varchar(32) NOT NULL,
  `url` varchar(500) NOT NULL,
  `ordem` int NOT NULL DEFAULT 0,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `peca_fotos_peca_idx` (`peca_id`),
  CONSTRAINT `peca_fotos_peca_fk` FOREIGN KEY (`peca_id`) REFERENCES `pecas`(`id`) ON DELETE CASCADE
);

-- ----- CRM (F3: clientes + preferências) -----
CREATE TABLE IF NOT EXISTS `clientes` (
  `id` varchar(32) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `telefone` varchar(30) NOT NULL,
  `whatsapp` varchar(30) DEFAULT NULL,
  `email` varchar(191) DEFAULT NULL,
  `aniversario` date DEFAULT NULL,
  `endereco` text,
  `bairro` varchar(100) DEFAULT NULL,
  `cidade` varchar(100) DEFAULT NULL,
  `estado` varchar(2) DEFAULT NULL,
  `observacoes` text,
  `ativa` boolean NOT NULL DEFAULT true,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `clientes_nome_idx` (`nome`),
  KEY `clientes_telefone_idx` (`telefone`),
  KEY `clientes_ativa_idx` (`ativa`)
);

CREATE TABLE IF NOT EXISTS `preferencias_cliente` (
  `id` varchar(32) NOT NULL,
  `cliente_id` varchar(32) NOT NULL,
  `tamanho_superior` varchar(20) DEFAULT NULL,
  `tamanho_inferior` varchar(20) DEFAULT NULL,
  `numeracao_calcado` varchar(10) DEFAULT NULL,
  `cores_preferidas` text,
  `cores_rejeitadas` text,
  `estilos` text,
  `marcas_favoritas` text,
  `frequencia_compra` enum('semanal','quinzenal','mensal','esporadica','desconhecida') NOT NULL DEFAULT 'desconhecida',
  `notas_comerciais` text,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `preferencias_cliente_unique` (`cliente_id`),
  CONSTRAINT `preferencias_cliente_fk` FOREIGN KEY (`cliente_id`) REFERENCES `clientes`(`id`) ON DELETE CASCADE
);

-- ----- Operacional (F4: malas + visitas + demonstrações) -----
CREATE TABLE IF NOT EXISTS `malas` (
  `id` varchar(32) NOT NULL,
  `cliente_id` varchar(32) NOT NULL,
  `titulo` varchar(200) DEFAULT NULL,
  `data_prevista` date DEFAULT NULL,
  `status` enum('planejada','em_curso','concluida','cancelada') NOT NULL DEFAULT 'planejada',
  `iniciada_em` timestamp NULL DEFAULT NULL,
  `concluida_em` timestamp NULL DEFAULT NULL,
  `observacoes` text,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `malas_cliente_idx` (`cliente_id`),
  KEY `malas_status_idx` (`status`),
  KEY `malas_data_idx` (`data_prevista`),
  CONSTRAINT `malas_cliente_fk` FOREIGN KEY (`cliente_id`) REFERENCES `clientes`(`id`)
);

CREATE TABLE IF NOT EXISTS `mala_itens` (
  `id` varchar(32) NOT NULL,
  `mala_id` varchar(32) NOT NULL,
  `peca_id` varchar(32) NOT NULL,
  `ordem` int NOT NULL DEFAULT 0,
  `observacao_selecao` text,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `mala_itens_mala_idx` (`mala_id`),
  KEY `mala_itens_peca_idx` (`peca_id`),
  UNIQUE KEY `mala_itens_unique` (`mala_id`, `peca_id`),
  CONSTRAINT `mala_itens_mala_fk` FOREIGN KEY (`mala_id`) REFERENCES `malas`(`id`) ON DELETE CASCADE,
  CONSTRAINT `mala_itens_peca_fk` FOREIGN KEY (`peca_id`) REFERENCES `pecas`(`id`)
);

CREATE TABLE IF NOT EXISTS `demonstracoes` (
  `id` varchar(32) NOT NULL,
  `mala_id` varchar(32) NOT NULL,
  `peca_id` varchar(32) NOT NULL,
  `resultado` enum('demonstrada','aprovada','recusada','vendida','devolvida','interesse_futuro') NOT NULL,
  `observacao` text,
  `registrado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `demonstracoes_unique` (`mala_id`, `peca_id`),
  KEY `demonstracoes_mala_idx` (`mala_id`),
  KEY `demonstracoes_peca_idx` (`peca_id`),
  CONSTRAINT `demonstracoes_mala_fk` FOREIGN KEY (`mala_id`) REFERENCES `malas`(`id`) ON DELETE CASCADE,
  CONSTRAINT `demonstracoes_peca_fk` FOREIGN KEY (`peca_id`) REFERENCES `pecas`(`id`)
);
