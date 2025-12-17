package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.arguments.IntegerArgumentType;
import com.mojang.brigadier.arguments.StringArgumentType;
import com.mojang.brigadier.context.CommandContext;
import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.models.GuildData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.server.level.ServerPlayer;

public class GuildCommand {
    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(Commands.literal("guilda")
            .then(Commands.literal("info")
                .executes(GuildCommand::showGuildInfo))
            .then(Commands.literal("criar")
                .then(Commands.argument("nome", StringArgumentType.word())
                    .then(Commands.argument("tag", StringArgumentType.word())
                        .executes(GuildCommand::createGuild))))
            .then(Commands.literal("entrar")
                .then(Commands.argument("nome", StringArgumentType.word())
                    .executes(GuildCommand::joinGuild)))
            .then(Commands.literal("sair")
                .executes(GuildCommand::leaveGuild))
            .then(Commands.literal("convidar")
                .then(Commands.argument("jogador", StringArgumentType.word())
                    .executes(GuildCommand::invitePlayer)))
            .then(Commands.literal("nexus")
                .executes(GuildCommand::showNexusInfo))
            .then(Commands.literal("lista")
                .executes(GuildCommand::listGuilds))
            .then(Commands.literal("escudo")
                .then(Commands.literal("ativar")
                    .then(Commands.argument("horas", IntegerArgumentType.integer(1, 24))
                        .executes(GuildCommand::activateShield)))
                .then(Commands.literal("status")
                    .executes(GuildCommand::shieldStatus))
                .then(Commands.literal("desativar")
                    .executes(GuildCommand::deactivateShield)))
            .executes(GuildCommand::showGuildInfo));
    }
    
    private static int showGuildInfo(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            
            if (guild == null) {
                MessageUtils.sendWarning(player, "Voce nao pertence a nenhuma guilda.");
                MessageUtils.send(player, "Use /guilda lista para ver as guildas disponiveis.");
                MessageUtils.send(player, "Use /guilda entrar <nome> para entrar em uma guilda.");
                MessageUtils.send(player, "Use /guilda criar <nome> <tag> para criar uma!");
                return 1;
            }
            
            MessageUtils.sendInfo(player, "=== Guilda " + guild.getName() + " [" + guild.getTag() + "] ===");
            MessageUtils.send(player, "Membros: " + guild.getMembers() + "/" + guild.getMaxMembers());
            MessageUtils.send(player, "Nexus Nivel: " + guild.getNexusLevel());
            MessageUtils.send(player, "Nexus Vida: " + guild.getNexusHealth() + "/" + guild.getMaxNexusHealth());
            MessageUtils.send(player, "Nexus Posicionado: " + (guild.isNexusPlaced() ? "Sim" : "Nao"));
            MessageUtils.send(player, "Escudo: " + (guild.isShieldActive() ? "Ativo" : "Inativo"));
            
            if (guild.getDebt() > 0) {
                MessageUtils.sendWarning(player, "Divida: " + guild.getDebt() + " coins");
            }
        }
        return 1;
    }
    
    private static int showNexusInfo(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            
            if (guild == null) {
                MessageUtils.sendError(player, "Voce nao pertence a nenhuma guilda.");
                return 0;
            }
            
            MessageUtils.sendInfo(player, "=== Nexus da Guilda ===");
            MessageUtils.send(player, "Nivel: " + guild.getNexusLevel() + "/5");
            MessageUtils.send(player, "Vida: " + guild.getNexusHealth() + "/" + guild.getMaxNexusHealth());
            MessageUtils.send(player, "Posicionado: " + (guild.isNexusPlaced() ? "Sim" : "Nao"));
            MessageUtils.send(player, "Status: " + (guild.isNexusActive() ? "Ativo" : "DESTRUIDO"));
            
            if (guild.isShieldActive()) {
                MessageUtils.sendSuccess(player, "Escudo de protecao ATIVO");
            }
            
            MessageUtils.send(player, "");
            MessageUtils.send(player, "Capacidades por nivel:");
            MessageUtils.send(player, "Nivel 1: 100 HP, 5 membros");
            MessageUtils.send(player, "Nivel 2: 200 HP, 10 membros");
            MessageUtils.send(player, "Nivel 3: 350 HP, 15 membros");
            MessageUtils.send(player, "Nivel 4: 500 HP, 20 membros");
            MessageUtils.send(player, "Nivel 5: 750 HP, 30 membros");
        }
        return 1;
    }
    
    private static int createGuild(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            String name = StringArgumentType.getString(context, "nome");
            String tag = StringArgumentType.getString(context, "tag");
            
            if (!NexusPlugin.getInstance().getTeamSystem().hasPlayerChosenTeam(player.getUUID())) {
                MessageUtils.sendError(player, "Voce precisa escolher um time primeiro!");
                MessageUtils.send(player, "Use /time escolher <solar|lunar>");
                return 0;
            }
            
            if (tag.length() > 4) {
                MessageUtils.sendError(player, "Tag deve ter no maximo 4 caracteres!");
                return 0;
            }
            
            GuildData existing = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            if (existing != null) {
                MessageUtils.sendError(player, "Voce ja pertence a uma guilda!");
                return 0;
            }
            
            var team = NexusPlugin.getInstance().getTeamSystem().getPlayerTeam(player.getUUID());
            if (team == null) {
                MessageUtils.sendError(player, "Voce precisa escolher um time primeiro!");
                return 0;
            }
            
            if (!NexusPlugin.getInstance().getGuildSystem().canCreateGuildForTeam(team.getId())) {
                MessageUtils.sendError(player, "O time ja tem o maximo de 6 guildas!");
                return 0;
            }
            
            GuildData newGuild = NexusPlugin.getInstance().getGuildSystem().createGuild(name, tag.toUpperCase(), team.getId(), player.getUUID());
            
            if (newGuild != null) {
                MessageUtils.sendSuccess(player, "Guilda " + name + " [" + tag.toUpperCase() + "] criada!");
                MessageUtils.sendWarning(player, "IMPORTANTE: Voce tem 30 MINUTOS para posicionar o Nexus!");
                MessageUtils.send(player, "Voce recebeu o item Nexus Crystal. Clique com botao direito em uma superficie para posiciona-lo.");
                MessageUtils.sendWarning(player, "Se nao posicionar em 30 minutos, a guilda sera DESFEITA!");
                
                NexusPlugin.getInstance().getNexusSystem().giveNexusItem(player);
                NexusPlugin.getInstance().getNexusSystem().startPlacementTimer(newGuild.getId(), player.getUUID());
            } else {
                MessageUtils.sendError(player, "Erro ao criar guilda. Tente novamente.");
            }
        }
        return 1;
    }
    
    private static int joinGuild(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            String guildName = StringArgumentType.getString(context, "nome");
            
            if (!NexusPlugin.getInstance().getTeamSystem().hasPlayerChosenTeam(player.getUUID())) {
                MessageUtils.sendError(player, "Voce precisa escolher um time primeiro!");
                MessageUtils.send(player, "Use /time escolher <solar|lunar>");
                return 0;
            }
            
            GuildData existingGuild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            if (existingGuild != null) {
                MessageUtils.sendError(player, "Voce ja pertence a guilda " + existingGuild.getName() + "!");
                MessageUtils.send(player, "Use /guilda sair primeiro se quiser mudar.");
                return 0;
            }
            
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getGuildByName(guildName);
            if (guild == null) {
                MessageUtils.sendError(player, "Guilda '" + guildName + "' nao encontrada!");
                MessageUtils.send(player, "Use /guilda lista para ver as guildas disponiveis.");
                return 0;
            }
            
            var playerTeam = NexusPlugin.getInstance().getTeamSystem().getPlayerTeam(player.getUUID());
            if (playerTeam == null || !playerTeam.getId().equals(guild.getTeamId())) {
                MessageUtils.sendError(player, "Voce so pode entrar em guildas do seu time!");
                return 0;
            }
            
            if (!guild.isNexusPlaced()) {
                MessageUtils.sendError(player, "Esta guilda ainda nao posicionou o Nexus!");
                MessageUtils.send(player, "Aguarde o lider posicionar o Nexus para poder entrar.");
                return 0;
            }
            
            if (guild.getMembers() >= guild.getMaxMembers()) {
                MessageUtils.sendError(player, "Esta guilda esta cheia! (" + guild.getMembers() + "/" + guild.getMaxMembers() + ")");
                return 0;
            }
            
            boolean joined = NexusPlugin.getInstance().getGuildSystem().addPlayerToGuild(player.getUUID(), guild.getId());
            if (joined) {
                MessageUtils.sendSuccess(player, "Voce entrou na guilda " + guild.getName() + " [" + guild.getTag() + "]!");
                NexusPlugin.getInstance().getGuildSystem().broadcastToGuild(guild.getId(), 
                    player.getName().getString() + " entrou na guilda!");
            } else {
                MessageUtils.sendError(player, "Erro ao entrar na guilda. Tente novamente.");
            }
        }
        return 1;
    }
    
    private static int leaveGuild(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            
            if (guild == null) {
                MessageUtils.sendError(player, "Voce nao pertence a nenhuma guilda.");
                return 0;
            }
            
            if (NexusPlugin.getInstance().getGuildSystem().isGuildLeader(player.getUUID(), guild.getId())) {
                MessageUtils.sendError(player, "Voce e o lider da guilda! Transfira a lideranca antes de sair.");
                return 0;
            }
            
            boolean left = NexusPlugin.getInstance().getGuildSystem().removePlayerFromGuild(player.getUUID(), guild.getId());
            if (left) {
                MessageUtils.sendSuccess(player, "Voce saiu da guilda " + guild.getName() + ".");
                NexusPlugin.getInstance().getGuildSystem().broadcastToGuild(guild.getId(),
                    player.getName().getString() + " saiu da guilda.");
            } else {
                MessageUtils.sendError(player, "Erro ao sair da guilda. Tente novamente.");
            }
        }
        return 1;
    }
    
    private static int invitePlayer(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            String targetName = StringArgumentType.getString(context, "jogador");
            
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            if (guild == null) {
                MessageUtils.sendError(player, "Voce nao pertence a nenhuma guilda.");
                return 0;
            }
            
            if (!guild.isNexusPlaced()) {
                MessageUtils.sendError(player, "O Nexus precisa ser posicionado primeiro!");
                return 0;
            }
            
            ServerPlayer target = NexusPlugin.getInstance().getServer().getPlayerList().getPlayerByName(targetName);
            if (target == null) {
                MessageUtils.sendError(player, "Jogador '" + targetName + "' nao esta online.");
                return 0;
            }
            
            if (target.getUUID().equals(player.getUUID())) {
                MessageUtils.sendError(player, "Voce nao pode convidar a si mesmo!");
                return 0;
            }
            
            GuildData targetGuild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(target.getUUID());
            if (targetGuild != null) {
                MessageUtils.sendError(player, targetName + " ja pertence a uma guilda.");
                return 0;
            }
            
            var targetTeam = NexusPlugin.getInstance().getTeamSystem().getPlayerTeam(target.getUUID());
            var playerTeam = NexusPlugin.getInstance().getTeamSystem().getPlayerTeam(player.getUUID());
            
            if (targetTeam == null || !targetTeam.getId().equals(playerTeam.getId())) {
                MessageUtils.sendError(player, targetName + " nao esta no mesmo time que voce!");
                return 0;
            }
            
            MessageUtils.sendSuccess(player, "Convite enviado para " + targetName + "!");
            MessageUtils.sendInfo(target, "Voce foi convidado para a guilda " + guild.getName() + " [" + guild.getTag() + "]!");
            MessageUtils.send(target, "Use /guilda entrar " + guild.getName() + " para aceitar.");
        }
        return 1;
    }
    
    private static int activateShield(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            int hours = IntegerArgumentType.getInteger(context, "horas");
            
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            if (guild == null) {
                MessageUtils.sendError(player, "Voce nao pertence a nenhuma guilda.");
                return 0;
            }
            
            if (!NexusPlugin.getInstance().getGuildSystem().isGuildLeader(player.getUUID(), guild.getId())) {
                MessageUtils.sendError(player, "Apenas o lider pode ativar o escudo!");
                return 0;
            }
            
            if (guild.isShieldActive()) {
                MessageUtils.sendWarning(player, "O escudo ja esta ativo!");
                return 0;
            }
            
            int nexusLevel = guild.getNexusLevel();
            var shieldConfig = NexusPlugin.getInstance().getConfigSystem().getShieldConfig(nexusLevel);
            
            if (hours > shieldConfig.maxHours) {
                MessageUtils.sendError(player, "Maximo de " + shieldConfig.maxHours + " horas para Nexus nivel " + nexusLevel + "!");
                return 0;
            }
            
            int cost = shieldConfig.cost * hours;
            var economy = NexusPlugin.getInstance().getVaultEconomy();
            
            if (economy.isEnabled()) {
                if (!economy.hasBalance(player.getUUID(), cost)) {
                    MessageUtils.sendError(player, "Saldo insuficiente! Custo: " + economy.formatCurrency(cost));
                    return 0;
                }
                
                economy.withdraw(player.getUUID(), cost);
            }
            
            boolean activated = NexusPlugin.getInstance().getGuildSystem().activateShield(guild.getId(), hours);
            if (activated) {
                MessageUtils.sendSuccess(player, "Escudo ativado por " + hours + " hora(s)!");
                if (economy.isEnabled()) {
                    MessageUtils.send(player, "Custo: " + economy.formatCurrency(cost));
                }
                MessageUtils.send(player, "O Nexus esta protegido e nao pode ser atacado.");
                NexusPlugin.getInstance().getGuildSystem().broadcastToGuild(guild.getId(),
                    "Escudo de protecao ativado por " + hours + " hora(s)!");
            } else {
                if (economy.isEnabled()) {
                    economy.deposit(player.getUUID(), cost);
                }
                MessageUtils.sendError(player, "Erro ao ativar escudo. Tente novamente.");
            }
        }
        return 1;
    }
    
    private static int shieldStatus(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            if (guild == null) {
                MessageUtils.sendError(player, "Voce nao pertence a nenhuma guilda.");
                return 0;
            }
            
            if (guild.isShieldActive()) {
                String remaining = NexusPlugin.getInstance().getGuildSystem().getShieldTimeRemaining(guild.getId());
                MessageUtils.sendSuccess(player, "Escudo ATIVO");
                MessageUtils.send(player, "Tempo restante: " + remaining);
            } else {
                MessageUtils.sendWarning(player, "Escudo INATIVO");
                MessageUtils.send(player, "Use /guilda escudo ativar <horas> para ativar.");
            }
        }
        return 1;
    }
    
    private static int deactivateShield(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            if (guild == null) {
                MessageUtils.sendError(player, "Voce nao pertence a nenhuma guilda.");
                return 0;
            }
            
            if (!NexusPlugin.getInstance().getGuildSystem().isGuildLeader(player.getUUID(), guild.getId())) {
                MessageUtils.sendError(player, "Apenas o lider pode desativar o escudo!");
                return 0;
            }
            
            if (!guild.isShieldActive()) {
                MessageUtils.sendWarning(player, "O escudo ja esta inativo.");
                return 0;
            }
            
            boolean deactivated = NexusPlugin.getInstance().getGuildSystem().deactivateShield(guild.getId());
            if (deactivated) {
                MessageUtils.sendWarning(player, "Escudo desativado!");
                NexusPlugin.getInstance().getGuildSystem().broadcastToGuild(guild.getId(),
                    "ATENCAO: Escudo de protecao foi DESATIVADO!");
            }
        }
        return 1;
    }
    
    private static int listGuilds(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            var playerTeam = NexusPlugin.getInstance().getTeamSystem().getPlayerTeam(player.getUUID());
            var allGuilds = NexusPlugin.getInstance().getGuildSystem().getAllGuilds();
            
            MessageUtils.sendInfo(player, "=== Guildas do Servidor ===");
            
            if (playerTeam != null) {
                MessageUtils.send(player, "Seu time: " + (playerTeam.isSolar() ? "Solar" : "Lunar"));
                MessageUtils.send(player, "");
            }
            
            for (GuildData guild : allGuilds) {
                String teamName = NexusPlugin.getInstance().getTeamSystem().getTeamName(guild.getTeamId());
                String status = !guild.isNexusPlaced() ? "Aguardando Nexus" : 
                               guild.isNexusActive() ? "Ativo" : "Destruido";
                String members = guild.getMembers() + "/" + guild.getMaxMembers();
                
                boolean canJoin = playerTeam != null && playerTeam.getId().equals(guild.getTeamId()) && 
                                  guild.isNexusPlaced() && guild.getMembers() < guild.getMaxMembers();
                
                MessageUtils.send(player, guild.getName() + " [" + guild.getTag() + "] - " + teamName + " - " + status + " - " + members);
                if (canJoin) {
                    MessageUtils.sendSuccess(player, "  -> Voce pode entrar! Use /guilda entrar " + guild.getName());
                }
            }
            
            if (allGuilds.isEmpty()) {
                MessageUtils.send(player, "Nenhuma guilda criada ainda.");
                MessageUtils.send(player, "Use /guilda criar <nome> <tag> para criar a primeira!");
            }
        }
        return 1;
    }
}
