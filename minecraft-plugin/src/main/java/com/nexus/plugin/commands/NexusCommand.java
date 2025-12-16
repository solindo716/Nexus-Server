package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.context.CommandContext;
import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.server.level.ServerPlayer;

public class NexusCommand {
    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(Commands.literal("nexus")
            .then(Commands.literal("info")
                .executes(NexusCommand::showInfo))
            .then(Commands.literal("reload")
                .requires(source -> source.hasPermission(4))
                .executes(NexusCommand::reload))
            .executes(NexusCommand::showHelp));
    }
    
    private static int showHelp(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            MessageUtils.sendInfo(player, "=== Comandos Nexus ===");
            MessageUtils.send(player, "/nexus info - Informacoes do servidor");
            MessageUtils.send(player, "/time - Gerenciar times");
            MessageUtils.send(player, "/guilda - Gerenciar guildas");
            MessageUtils.send(player, "/vip - Informacoes VIP");
            MessageUtils.send(player, "/coins - Economia");
            MessageUtils.send(player, "/ranking - Rankings");
            MessageUtils.send(player, "/recompensa - Resgatar recompensas");
        }
        return 1;
    }
    
    private static int showInfo(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            MessageUtils.sendInfo(player, "=== Servidor Nexus ===");
            MessageUtils.send(player, "Guerra estrategica entre times Solar e Lunar");
            MessageUtils.send(player, "Cada time pode ter ate 6 guildas");
            MessageUtils.send(player, "Destrua o Nexus inimigo para ganhar pontos!");
            MessageUtils.send(player, "");
            MessageUtils.send(player, "VIPs: Guerreiro, Lorde, Mago");
            MessageUtils.send(player, "VIP nao e pay-to-win - apenas economia e conveniencia");
        }
        return 1;
    }
    
    private static int reload(CommandContext<CommandSourceStack> context) {
        NexusPlugin.getInstance().getConfig().load();
        NexusPlugin.getInstance().getTeamSystem().refreshTeams();
        NexusPlugin.getInstance().getGuildSystem().refreshGuilds();
        
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            MessageUtils.sendSuccess(player, "Plugin recarregado com sucesso!");
        }
        return 1;
    }
}
