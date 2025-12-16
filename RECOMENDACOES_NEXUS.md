# Recomendacoes para o Sistema Nexus

Este documento contem recomendacoes estrategicas para o servidor Minecraft "Nexus" com foco em guerra de guildas e times (Solar vs Lunar).

---

## 1. Mecanicas de Jogo

### 1.1 Sistema de Buffs de Time
- **Buff do Time Lider**: O time com mais pontos deve receber buffs especiais (ex: +10% dano, +5% velocidade de mineracao)
- **Rotatividade**: Atualizar o buff a cada hora para manter a competitividade
- **Indicador Visual**: Mostrar claramente no HUD do jogador qual time esta liderando

### 1.2 Objetivos (Bosses Cataclysm)
- **Spawn Programado**: Definir horarios especificos para spawn de bosses legendarios (horarios de pico)
- **Notificacao Global**: Avisar todos os jogadores quando um boss epico/lendario spawnar
- **Cooldown entre Kills**: Evitar farm excessivo com cooldown de 2-4 horas por boss
- **Bonus de Participacao**: Todos que causarem dano ao boss devem receber recompensa proporcional

### 1.3 Sistema de Nexus
- **Niveis de Dificuldade**: Cada nivel de guilda deve aumentar a resistencia do Nexus
- **Alerta de Ataque**: Notificar membros da guilda quando o Nexus estiver sob ataque
- **Periodo de Vulnerabilidade**: Definir horarios em que o Nexus pode ser atacado (evitar ataques de madrugada)
- **Reconstrucao Gradual**: Nexus regenerar lentamente durante periodos de escudo

### 1.4 Sistema de Escudo
- **Escudo de Emergencia**: Permitir ativar escudo instantaneo com custo muito alto
- **Escudo por Nivel**: Guildas de nivel maior podem comprar escudos mais longos
- **Notificacao de Expiracao**: Avisar 2 horas antes do escudo expirar

---

## 2. Balanceamento Economico

### 2.1 Inflacao e Deflacao
- **Sumidouros de Coins**: Criar formas de gastar coins (reparos, upgrades, impostos)
- **Limite de Acumulo**: Considerar um "imposto de inatividade" para guildas que nao jogam
- **Eventos de Custo**: Eventos especiais que custam coins para participar

### 2.2 Sistema de Dividas
- **Consequencias Claras**: Guildas em divida nao podem:
  - Declarar guerra
  - Ativar escudos
  - Recrutar novos membros
  - Fazer upgrade de base
- **Pagamento Parcial**: Permitir pagar divida em parcelas
- **Juros**: Considerar juros baixos para incentivar pagamento rapido

### 2.3 Economia do Servidor (Dinheiro Real)
- **Meta Mensal**: Defina uma meta de receita minima para cobrir custos + reserva
- **Promocoes Sazonais**: Descontos em datas especiais (Natal, aniversario do servidor)
- **Pacotes Combo**: VIP + itens com desconto
- **Programa de Indicacao**: Bonus para jogadores que trouxerem amigos

---

## 3. Sistema VIP (Nao Pay-to-Win)

### 3.1 Beneficios Recomendados por Tier

**Guerreiro (R$ 15-20)**
- Tag colorida no chat
- Acesso a /fly em areas seguras
- Kit cosmetico diario
- Prioridade na fila do servidor
- 1 home extra

**Lorde (R$ 25-35)**
- Todos os beneficios anteriores
- Particulas personalizadas
- Acesso a pets cosmeticos
- 2 homes extras
- Comando /hat
- Nickname colorido

**Mago (R$ 40-50)**
- Todos os beneficios anteriores
- Acesso a todos os cosmeticos
- 5 homes extras
- Prefixo personalizado
- Acesso antecipado a eventos
- Canal exclusivo no Discord

### 3.2 O que NÃO incluir no VIP
- Bonus de dano
- Bonus de mineracao (alem do estetico)
- Equipamentos exclusivos com stats
- Habilidades de combate
- Vantagens em objetivos/bosses

---

## 4. Eventos e Engajamento

### 4.1 Eventos Semanais
- **Guerra Total (Domingo)**: Todos os escudos sao desativados por 2 horas
- **Corrida de Bosses (Sabado)**: Spawn especial de multiplos bosses
- **Desafio de Mineracao (Quarta)**: Quem minerar mais blocos ganha bonus

### 4.2 Eventos Mensais
- **Temporada de Guerra**: Ranking mensal com premios
- **Torneio 1v1**: Competicao individual entre jogadores
- **Invasao de Mobs**: Evento PvE cooperativo

### 4.3 Recompensas de Login Diario
- Dia 1-6: Coins crescentes
- Dia 7: Kit especial
- Dia 14: Cosmetico exclusivo
- Dia 30: Titulo especial

---

## 5. Moderacao e Seguranca

### 5.1 Anti-Cheat
- **Implementar sistema robusto**: EssentialsX + Vulcan ou similar
- **Monitoramento de Logs**: Dashboard deve mostrar alertas de comportamento suspeito
- **Ban Automatico**: Para cheats obvios (fly hack, speed hack)

### 5.2 Sistema de Reports
- **Comando /report**: Jogadores podem reportar outros
- **Fila de Moderacao**: Reports aparecem no dashboard
- **Sistema de Evidencias**: Logs automaticos de acoes suspeitas

### 5.3 Protecao de Dados
- **Backups Diarios**: Automatizar backup do mundo e banco de dados
- **Rollback por Guilda**: Capacidade de reverter apenas uma guilda se necessario
- **Logs de Transacoes**: Registrar todas as transacoes economicas

---

## 6. Infraestrutura Tecnica

### 6.1 Servidor Minecraft
- **RAM Recomendada**: 16GB+ para 100+ jogadores
- **CPU**: 4+ cores com clock alto (Minecraft e single-threaded)
- **Armazenamento**: SSD NVMe para mundo e plugins
- **Protecao DDoS**: Essencial para servidores competitivos

### 6.2 Plugin Java (Forge + Arclight)
- **Estrutura Modular**: Separar funcionalidades em modulos
- **Banco de Dados**: PostgreSQL via HikariCP
- **Cache**: Usar cache local para dados frequentes (rankings, stats)
- **API REST**: Endpoint para o dashboard web consultar dados em tempo real

### 6.3 Dashboard Web
- **WebSocket**: Para atualizacoes em tempo real
- **Autenticacao**: Sistema de login para admins
- **Logs Persistentes**: Armazenar pelo menos 30 dias de logs
- **Graficos de Tendencia**: Visualizar evolucao ao longo do tempo

---

## 7. Metricas para Acompanhar

### 7.1 Engajamento
- Jogadores unicos por dia/semana/mes
- Tempo medio de sessao
- Taxa de retencao (jogadores que voltam)
- Horarios de pico

### 7.2 Economia
- Coins em circulacao total
- Transacoes por dia
- Maior/menor guilda por coins
- Conversao VIP (novos jogadores -> VIP)

### 7.3 Competitividade
- Balanco entre times (Solar vs Lunar)
- Numero de guildas ativas
- Destruicoes de Nexus por semana
- Bosses mortos por time

### 7.4 Financeiro
- Receita mensal
- Custo por jogador
- Margem de lucro
- Previsao de crescimento

---

## 8. Proximos Passos Recomendados

### Curto Prazo (1-2 semanas)
1. Finalizar integracao do plugin Java com o dashboard
2. Implementar WebSocket para dados em tempo real
3. Adicionar sistema de autenticacao no dashboard
4. Testar sistema de economia com jogadores beta

### Medio Prazo (1-2 meses)
1. Lancar temporada 1 com ranking oficial
2. Implementar todos os eventos semanais
3. Adicionar graficos de tendencia no dashboard
4. Sistema de reports e moderacao completo

### Longo Prazo (3-6 meses)
1. App mobile para acompanhar guilda
2. Sistema de clans/alianças entre guildas
3. Mapa dinamico do mundo
4. Integracao com Discord (bots, notificacoes)

---

## Conclusao

O servidor Nexus tem potencial para ser um dos melhores servidores de guerra de guildas do Brasil. O segredo esta em manter o balanco entre:

- **Competitividade**: Times e guildas precisam ter chances reais de vitoria
- **Monetizacao**: VIP atraente sem ser pay-to-win
- **Engajamento**: Eventos regulares que mantenham jogadores ativos
- **Justica**: Moderacao ativa e anti-cheat eficiente

Com as mecanicas atuais (2 times fixos, 6 guildas por time, bosses do Cataclysm, 4 tipos de ranking), voce tem uma base solida. O proximo passo e integrar o plugin Java com este dashboard para gerenciamento em tempo real.

Boa sorte com o Nexus! 🎮⚔️
