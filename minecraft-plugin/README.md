# Nexus Plugin - Minecraft Server Management

Plugin para servidor Minecraft de guerra estrategica "Nexus" rodando em Forge + Arclight.

## Requisitos

- Minecraft 1.20.1
- Forge 47.2.0+
- Arclight (Bukkit/Spigot compatibility layer)
- Mod Cataclysm (para bosses)
- Java 17+

## Compilacao

```bash
cd minecraft-plugin
./gradlew build
```

O arquivo JAR sera gerado em `build/libs/nexus-plugin-1.0.0.jar`

## Instalacao

1. Compile o plugin com `./gradlew build`
2. Copie o JAR para a pasta `mods/` do servidor
3. Configure `config/nexus/config.toml`
4. Inicie o servidor

## Configuracao

O arquivo `config/nexus/config.toml` permite configurar:

- URL da API do dashboard web
- Multiplicadores de XP por tier VIP
- Bonus de recompensas por tier VIP
- Slots de venda por tier VIP
- Bonus de Nexus por tier VIP

## Comandos

### Gerais
- `/nexus` - Menu de ajuda
- `/nexus info` - Informacoes do servidor
- `/nexus reload` - Recarregar configuracoes (admin)

### Times (Escolha Obrigatoria)
- `/time escolher <solar|lunar>` - Escolher time (OBRIGATORIO ao entrar)
- `/time info` - Informacoes do seu time
- `/time pontos` - Pontuacao dos times Solar/Lunar

**IMPORTANTE:** O jogador NAO pode se mover ate escolher um time!

### Guildas
- `/guilda criar <nome> <tag>` - Criar guilda (precisa escolher time antes)
- `/guilda entrar <nome>` - Entrar em uma guilda do seu time
- `/guilda sair` - Sair da guilda atual
- `/guilda convidar <jogador>` - Convidar jogador para sua guilda
- `/guilda info` - Informacoes da sua guilda
- `/guilda nexus` - Status do Nexus
- `/guilda lista` - Listar todas as guildas
- `/guilda escudo ativar <horas>` - Ativar escudo (apenas lider)
- `/guilda escudo status` - Ver status do escudo
- `/guilda escudo desativar` - Desativar escudo (apenas lider)

### Sistema de Nexus (End Crystal)
Ao criar uma guilda, o lider recebe um item "Nexus Crystal":
- Clique com botao direito em uma superficie para posicionar
- **ATENCAO:** 30 minutos para posicionar, senao a guilda e desfeita!
- Jogadores so podem entrar na guilda apos o Nexus ser posicionado
- O Nexus e um End Crystal que recebe dano mas nao explode
- Se o Nexus for destruido, a guilda e eliminada da guerra

### VIP
- `/vip info` - Informacoes dos tiers VIP
- `/vip status` - Seu status VIP
- `/vip set <jogador> <tier> [dias]` - Definir VIP (admin)
- `/vip remove <jogador>` - Remover VIP (admin)

### Rankings
- `/ranking kills` - Top eliminacoes
- `/ranking kd` - Melhor K/D ratio
- `/ranking mineracao` - Top mineracao
- `/ranking pontos` - Top pontos
- `/ranking meu` - Suas posicoes

### Recompensas
- `/recompensa diaria` - Resgatar recompensa diaria
- `/recompensa semanal` - Resgatar recompensa semanal (VIP)
- `/recompensa status` - Ver status das recompensas

## Sistema de Times

O servidor possui apenas 2 times fixos:
- **Solar** - Cor dourada
- **Lunar** - Cor prateada

Cada time pode ter no maximo 6 guildas.

**FLUXO DE ENTRADA:**
1. Jogador entra no servidor
2. Jogador fica IMOBILIZADO ate escolher um time
3. Usa `/time escolher solar` ou `/time escolher lunar`
4. Pode criar ou entrar em uma guilda do seu time

## Sistema de Guildas

Cada guilda possui um Nexus (End Crystal) que deve ser defendido.

### Criacao de Guilda
1. Escolha um time primeiro (`/time escolher`)
2. Crie a guilda (`/guilda criar MeuNome TAG`)
3. Voce recebe o item "Nexus Crystal"
4. Posicione o Nexus em 30 minutos
5. Outros jogadores podem entrar apos o Nexus ser posicionado

### Niveis do Nexus

| Nivel | Vida | Max Membros |
|-------|------|-------------|
| 1     | 100  | 5           |
| 2     | 200  | 10          |
| 3     | 350  | 15          |
| 4     | 500  | 20          |
| 5     | 750  | 30          |

### Sistema de Escudo
- O lider pode ativar escudo para proteger o Nexus
- Enquanto ativo, o Nexus nao pode ser atacado
- Duracao configuravel de 1 a 24 horas
- Use `/guilda escudo ativar <horas>`

## Sistema VIP

Os VIPs oferecem beneficios de economia e conveniencia, sem vantagens de combate (non-pay-to-win).

### Guerreiro (Tier 1)
- +2 slots de venda
- +20% recompensas
- 1 item raro semanal
- XP 1.2x
- Fila prioritaria
- Area VIP

### Lorde (Tier 2)
- +4 slots de venda
- +30% recompensas
- 2 itens raros semanais
- XP 1.5x
- Tag colorida
- Bonus ao destruir Nexus

### Mago (Tier 3)
- +6 slots de venda
- +80% recompensas
- 3 itens raros semanais
- XP 1.8x
- Maior bonus de Nexus
- Area VIP especial

## Objetivos (Bosses)

Apenas bosses do mod Cataclysm contam como objetivos:

### Raros (50 pontos)
- Ender Guardian
- Ender Golem
- Deeplings

### Epicos (250 pontos)
- Netherite Monstrosity
- Ignis
- Ancient Remnant

### Lendarios (750 pontos)
- The Leviathan
- The Harbinger

## API

O plugin sincroniza com o dashboard web atraves de uma API REST:

- `/api/players` - Gerenciamento de jogadores
- `/api/teams` - Times
- `/api/guilds` - Guildas
- `/api/objectives` - Objetivos/Bosses
- `/api/transactions` - Transacoes
- `/api/logs` - Logs

## Estrutura do Projeto

```
src/main/java/com/nexus/plugin/
├── NexusPlugin.java          # Classe principal
├── api/
│   ├── ApiClient.java        # Cliente HTTP
│   └── models/               # Modelos de dados
├── commands/                 # Comandos do plugin
│   ├── GuildCommand.java     # Comandos de guilda
│   ├── TeamCommand.java      # Comandos de time
│   ├── VipCommand.java       # Comandos VIP
│   ├── RankingCommand.java   # Comandos de ranking
│   └── RewardCommand.java    # Comandos de recompensa
├── config/
│   └── NexusConfig.java      # Configuracoes
├── events/                   # Event handlers
├── systems/
│   ├── TeamSystem.java       # Sistema de times
│   ├── GuildSystem.java      # Sistema de guildas
│   ├── NexusSystem.java      # Sistema de Nexus (End Crystal)
│   ├── VipSystem.java        # Sistema VIP
│   └── ...                   # Outros sistemas
└── utils/
    └── MessageUtils.java     # Utilitarios de mensagem
```

## Licenca

Proprietary - Uso exclusivo para servidor Nexus
