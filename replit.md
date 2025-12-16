# Nexus - Minecraft Server Management System

## Overview
Sistema de gerenciamento para servidor Minecraft "Nexus" - um servidor de guerra estratégica rodando em Forge + Arclight. O sistema consiste em um painel web administrativo para monitoramento e gerenciamento em tempo real.

## Estrutura do Servidor

### Times (Fixos)
- **Solar** e **Lunar** - Apenas 2 times com nomes fixos
- Cada time pode ter no máximo **6 guildas**

### Sistema de Guildas
- Cada guilda possui um Nexus (estrutura a ser defendida)
- Níveis de 1 a 5 com diferentes capacidades
- Sistema de escudos para proteção temporária
- Dívidas não vencem até serem pagas

### Rankings (4 tipos)
1. **Top Kills** - Maior número de eliminações
2. **Maior K/D** - Melhor razão kills/deaths
3. **Mineração** - Maior quantidade de blocos minerados
4. **Pontos Individuais** - Pontuação geral do jogador

### Objetivos Globais
- Apenas **bosses do mod Cataclysm**:
  - Ender Guardian, Netherite Monstrosity, The Leviathan, The Harbinger, Ignis, Ancient Remnant, Ender Golem, Deeplings
- Raridades: Raro (50pts), Épico (250pts), Lendário (750pts)

### Sistema VIP
3 níveis (não pay-to-win):
- **Guerreiro** - Benefícios básicos
- **Lorde** - Benefícios intermediários
- **Mago** - Benefícios premium

## Arquitetura do Projeto

### Frontend (client/)
- React com TypeScript
- Shadcn/UI para componentes
- Tailwind CSS para estilização
- wouter para roteamento
- TanStack Query para gerenciamento de estado

### Páginas
- `/` - Dashboard (visão geral)
- `/times` - Gerenciamento de times Solar/Lunar
- `/guildas` - Gerenciamento de guildas e Nexus
- `/jogadores` - Lista e rankings de jogadores
- `/objetivos` - Bosses do Cataclysm ativos
- `/economia` - Transações e preços
- `/balanco` - Balanço financeiro (receitas/despesas)
- `/vip` - Gerenciamento de VIPs
- `/logs` - Histórico de eventos
- `/configuracoes` - Ajustes do servidor

### Backend (server/)
- Express.js
- PostgreSQL com Drizzle ORM
- API REST

## Banco de Dados
Esquema em `shared/schema.ts` usando Drizzle ORM.

## Desenvolvimento

### Iniciar servidor
```bash
npm run dev
```

O servidor roda na porta 5000.

## Preferências do Usuário
- Interface em Português (PT-BR)
- Modo claro/escuro suportado
- Design limpo e moderno
