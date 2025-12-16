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

### Times
- `/time info` - Informacoes do seu time
- `/time pontos` - Pontuacao dos times Solar/Lunar

### Guildas
- `/guilda info` - Informacoes da sua guilda
- `/guilda criar <nome> <tag> <solar|lunar>` - Criar guilda
- `/guilda nexus` - Status do Nexus
- `/guilda lista` - Listar todas as guildas

### Economia
- `/coins saldo` - Ver seu saldo
- `/coins enviar <jogador> <quantia>` - Transferir coins
- `/coins dar <jogador> <quantia>` - Dar coins (admin)
- `/coins remover <jogador> <quantia>` - Remover coins (admin)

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

## Sistema de Guildas

Cada guilda possui um Nexus (bloco Beacon) que deve ser defendido.

### Niveis do Nexus

| Nivel | Vida | Max Membros |
|-------|------|-------------|
| 1     | 100  | 5           |
| 2     | 200  | 10          |
| 3     | 350  | 15          |
| 4     | 500  | 20          |
| 5     | 750  | 30          |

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
├── config/
│   └── NexusConfig.java      # Configuracoes
├── events/                   # Event handlers
├── systems/                  # Sistemas principais
└── utils/
    └── MessageUtils.java     # Utilitarios de mensagem
```

## Licenca

Proprietary - Uso exclusivo para servidor Nexus
