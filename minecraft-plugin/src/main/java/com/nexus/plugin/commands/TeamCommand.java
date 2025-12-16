package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.context.CommandContext;
import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.models.TeamData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.server.level.ServerPlayer;

public class TeamCommand {
    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(Commands.literal("time")
            .then(Commands.literal("info")
                .executes(TeamCommand::showTeamInfo))
            .then(Commands.literal("pontos")
                .executes(TeamCommand::showPoints))
            .executes(TeamCommand::showTeamInfo));
    }
    
    private static int showTeamInfo(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            TeamData playerTeam = NexusPlugin.getInstance().getTeamSystem().getPlayerTeam(player.getUUID());
            
            if (playerTeam == null) {
                MessageUtils.sendWarning(player, "Voce nao pertence a nenhum time.");
                MessageUtils.send(player, "Entre em uma guilda para fazer parte de um time!");
                return 1;
            }
            
            if (playerTeam.isSolar()) {
                MessageUtils.sendTeamSolar(player, "=== Time Solar ===");
            } else {
                MessageUtils.sendTeamLunar(player, "=== Time Lunar ===");
            }
            
            MessageUtils.send(player, "Pontos: " + playerTeam.getPoints());
            MessageUtils.send(player, "Buff ativo: " + (playerTeam.isBuffActive() ? "Sim" : "Nao"));
            
            int guildCount = NexusPlugin.getInstance().getGuildSystem()
                .getGuildsForTeam(playerTeam.getId()).size();
            MessageUtils.send(player, "Guildas: " + guildCount + "/6");
        }
        return 1;
    }
    
    private static int showPoints(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            TeamData solar = NexusPlugin.getInstance().getTeamSystem().getSolarTeam();
            TeamData lunar = NexusPlugin.getInstance().getTeamSystem().getLunarTeam();
            
            MessageUtils.sendInfo(player, "=== Pontuacao dos Times ===");
            
            if (solar != null) {
                MessageUtils.sendTeamSolar(player, "Solar: " + solar.getPoints() + " pontos");
            }
            if (lunar != null) {
                MessageUtils.sendTeamLunar(player, "Lunar: " + lunar.getPoints() + " pontos");
            }
            
            if (solar != null && lunar != null) {
                int diff = Math.abs(solar.getPoints() - lunar.getPoints());
                String leader = solar.getPoints() > lunar.getPoints() ? "Solar" : 
                               solar.getPoints() < lunar.getPoints() ? "Lunar" : "Empate";
                if (!leader.equals("Empate")) {
                    MessageUtils.send(player, leader + " lidera por " + diff + " pontos!");
                } else {
                    MessageUtils.send(player, "Os times estao empatados!");
                }
            }
        }
        return 1;
    }
}
