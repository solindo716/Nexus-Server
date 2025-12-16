package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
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
                        .then(Commands.argument("time", StringArgumentType.word())
                            .executes(GuildCommand::createGuild)))))
            .then(Commands.literal("nexus")
                .executes(GuildCommand::showNexusInfo))
            .then(Commands.literal("lista")
                .executes(GuildCommand::listGuilds))
            .executes(GuildCommand::showGuildInfo));
    }
    
    private static int showGuildInfo(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            GuildData guild = NexusPlugin.getInstance().getGuildSystem().getPlayerGuild(player.getUUID());
            
            if (guild == null) {
                MessageUtils.sendWarning(player, "Voce nao pertence a nenhuma guilda.");
                MessageUtils.send(player, "Use /guilda criar <nome> <tag> <solar|lunar> para criar uma!");
                return 1;
            }
            
            MessageUtils.sendInfo(player, "=== Guilda " + guild.getName() + " [" + guild.getTag() + "] ===");
            MessageUtils.send(player, "Membros: " + guild.getMembers() + "/" + guild.getMaxMembers());
            MessageUtils.send(player, "Nexus Nivel: " + guild.getNexusLevel());
            MessageUtils.send(player, "Nexus Vida: " + guild.getNexusHealth() + "/" + guild.getMaxNexusHealth());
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
            String teamName = StringArgumentType.getString(context, "time");
            
            if (!teamName.equalsIgnoreCase("solar") && !teamName.equalsIgnoreCase("lunar")) {
                MessageUtils.sendError(player, "Time invalido! Use: solar ou lunar");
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
            
            var team = NexusPlugin.getInstance().getTeamSystem().getTeamByName(teamName);
            if (team == null) {
                MessageUtils.sendError(player, "Time nao encontrado!");
                return 0;
            }
            
            if (!NexusPlugin.getInstance().getGuildSystem().canCreateGuildForTeam(team.getId())) {
                MessageUtils.sendError(player, "O time " + teamName + " ja tem o maximo de 6 guildas!");
                return 0;
            }
            
            NexusPlugin.getInstance().getGuildSystem().createGuild(name, tag.toUpperCase(), team.getId(), player.getUUID());
            MessageUtils.sendSuccess(player, "Guilda " + name + " [" + tag.toUpperCase() + "] criada no time " + teamName + "!");
        }
        return 1;
    }
    
    private static int listGuilds(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            var guilds = NexusPlugin.getInstance().getGuildSystem().getAllGuilds();
            
            MessageUtils.sendInfo(player, "=== Guildas do Servidor ===");
            
            for (GuildData guild : guilds) {
                String status = guild.isNexusActive() ? "Ativo" : "Destruido";
                MessageUtils.send(player, guild.getName() + " [" + guild.getTag() + "] - Nexus " + status);
            }
            
            if (guilds.isEmpty()) {
                MessageUtils.send(player, "Nenhuma guilda criada ainda.");
            }
        }
        return 1;
    }
}
